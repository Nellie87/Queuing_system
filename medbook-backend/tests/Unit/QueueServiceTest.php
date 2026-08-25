<?php

namespace Tests\Unit;

use App\Exceptions\InvalidTransitionException;
use App\Exceptions\QueueConflictException;
use App\Models\Customer;
use App\Services\QueueService;
use Carbon\Carbon;
use Database\Seeders\ScenarioSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class QueueServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_waiting_minutes_is_elapsed_time_from_original_arrival()
    {
        $customer = Customer::factory()->create([
            'original_arrival_at' => now()->subMinutes(37),
        ]);
        $service = new QueueService();

        $this->assertEquals(37, $service->calculateWaitingMinutes($customer, now()));
    }

    public function test_waiting_minutes_is_zero_when_arrival_is_in_the_future()
    {
        $customer = Customer::factory()->create([
            'original_arrival_at' => now()->addMinutes(10),
        ]);
        $service = new QueueService();

        $this->assertEquals(0, $service->calculateWaitingMinutes($customer, now()));
    }

    public function test_normal_customer_escalates_to_priority_at_exactly_60_minutes()
    {
        $customer = Customer::factory()->create([
            'original_priority' => 'Normal',
            'original_arrival_at' => now()->subMinutes(60),
        ]);
        $service = new QueueService();

        $this->assertEquals('Priority', $service->calculateEffectivePriority($customer, now()));
    }

    public function test_priority_customer_escalates_to_emergency_at_exactly_45_minutes()
    {
        $customer = Customer::factory()->create([
            'original_priority' => 'Priority',
            'original_arrival_at' => now()->subMinutes(45),
        ]);
        $service = new QueueService();

        $this->assertEquals('Emergency', $service->calculateEffectivePriority($customer, now()));
    }

    public function test_tie_break_uses_earlier_arrival_time()
    {
        $later = Customer::factory()->create(['original_priority' => 'Emergency', 'original_arrival_at' => now()->subMinutes(5)]);
        $earlier = Customer::factory()->create(['original_priority' => 'Emergency', 'original_arrival_at' => now()->subMinutes(10)]);
        $service = new QueueService();

        $queue = $service->sortWaitingCustomers(now());
        $this->assertTrue($queue->first()->is($earlier));
    }

    public function test_non_waiting_customer_excluded_from_queue()
    {
        Customer::factory()->create(['status' => 'Completed', 'original_priority' => 'Emergency']);
        $service = new QueueService();

        $this->assertCount(0, $service->sortWaitingCustomers(now()));
    }

    public function test_second_customer_cannot_be_set_being_served()
    {
        Customer::factory()->create(['status' => 'Being Served']);
        $second = Customer::factory()->create(['status' => 'Waiting']);
        $service = new QueueService();

        $this->expectException(QueueConflictException::class);
        $service->transitionStatus($second, 'Being Served');
    }

    public function test_invalid_transition_is_rejected()
    {
        $customer = Customer::factory()->create(['status' => 'Completed']);
        $service = new QueueService();

        $this->expectException(InvalidTransitionException::class);
        $service->transitionStatus($customer, 'Waiting');
    }

    public function test_full_scenario_produces_expected_queue_order()
    {
        $this->seed(ScenarioSeeder::class);
        $asOf = Carbon::parse('2026-08-20 11:15:00');
        $service = new QueueService();

        $order = $service->sortWaitingCustomers($asOf)->pluck('name')->toArray();

        $this->assertEquals(['Peter', 'Susan', 'Mary', 'John', 'Daniel'], $order);
    }
}