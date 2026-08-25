<?php

namespace App\Services;

use App\Models\Customer;
use Carbon\Carbon;
use Illuminate\Support\Collection;

use App\Exceptions\InvalidTransitionException;
use App\Exceptions\QueueConflictException;

class QueueService
    {
        private const ALLOWED_TRANSITIONS = [
        'Waiting'      => ['Being Served', 'Cancelled'],
        'Being Served' => ['Completed', 'Waiting'],
        'Completed'    => [],
        'Cancelled'    => [],
    ];

    public function transitionStatus(Customer $customer, string $newStatus): void
    {
        $allowed = self::ALLOWED_TRANSITIONS[$customer->status] ?? [];

        if (! in_array($newStatus, $allowed, true)) {
            throw new InvalidTransitionException(
                "Cannot move customer from {$customer->status} to {$newStatus}."
            );
        }

        if ($newStatus === 'Being Served') {
            $this->assertNoOneElseBeingServed($customer);
        }

        $customer->status = $newStatus;
        $customer->save();
    }

    private function assertNoOneElseBeingServed(Customer $customer): void
    {
        $alreadyServing = Customer::where('status', 'Being Served')
            ->where('id', '!=', $customer->id)
            ->lockForUpdate()
            ->exists();

        if ($alreadyServing) {
            throw new QueueConflictException('Another customer is already being served.');
        }
    }
   public function calculateEffectivePriority(Customer $customer, Carbon $asOf): string
    {
        $waitingMinutes = $this->calculateWaitingMinutes($customer, $asOf);

        return match ($customer->original_priority) {
            'Emergency' => 'Emergency',
            'Priority' => $waitingMinutes >= 45 ? 'Emergency' : 'Priority',
            'Normal' => match (true) {
                $waitingMinutes >= 90 => 'Emergency',
                $waitingMinutes >= 60 => 'Priority',
                default => 'Normal',
            },
            default => throw new \InvalidArgumentException(
                "Unknown original_priority: {$customer->original_priority}"
            ),
        };
    }

        /**
     * Rule 4: waiting time is always from original arrival, regardless of
     * Being Served <-> Waiting transitions in between (clock never resets).
     * Count elapsed full minutes using timestamps so timezone and Carbon
     * signed-diffs cannot invert or fractionalize the result.
     */
    public function calculateWaitingMinutes(Customer $customer, Carbon $asOf): int
    {
        $seconds = $asOf->getTimestamp() - $customer->original_arrival_at->getTimestamp();

        return (int) max(0, intdiv($seconds, 60));
    }

    /**
     * Rule 1 + Rule 2: only Waiting customers, ordered by effective priority,
     * then original arrival time, then creation order.
     */
    public function sortWaitingCustomers(Carbon $asOf): Collection
    {
        $priorityRank = ['Emergency' => 0, 'Priority' => 1, 'Normal' => 2];

        return Customer::where('status', 'Waiting')
            ->orderBy('original_arrival_at')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(function ($customer) use ($asOf) {
                $customer->effective_priority = $this->calculateEffectivePriority($customer, $asOf);
                $customer->waiting_minutes = $this->calculateWaitingMinutes($customer, $asOf);
                return $customer;
            })
            ->sortBy(fn ($c) => $priorityRank[$c->effective_priority])
            ->values();
    }

    public function nextToServe(Carbon $asOf): ?Customer
    {
        return $this->sortWaitingCustomers($asOf)->first();
    }

    public function currentlyServing(): ?Customer
{
    return Customer::where('status', 'Being Served')->first();
}
}