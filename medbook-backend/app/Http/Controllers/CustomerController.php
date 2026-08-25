<?php

namespace App\Http\Controllers;

use App\Exceptions\InvalidTransitionException;
use App\Exceptions\QueueConflictException;
use App\Http\Requests\StoreCustomerRequest;
use App\Http\Requests\UpdateStatusRequest;
use App\Models\Customer;
use App\Services\QueueService;
use Illuminate\Support\Facades\DB;

class CustomerController extends Controller
{
    public function __construct(private QueueService $queueService)
    {
    }

    public function index()
    {
        $queue = $this->queueService->sortWaitingCustomers(now());
        return response()->json($queue);
    }

    public function store(StoreCustomerRequest $request)
    {
        $customer = Customer::create($request->validated());
        return response()->json($customer, 201);
    }

    public function updateStatus(UpdateStatusRequest $request, Customer $customer)
    {
        try {
            DB::transaction(fn () => $this->queueService->transitionStatus(
                $customer,
                $request->validated()['status']
            ));
        } catch (InvalidTransitionException|QueueConflictException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json($customer->fresh());
    }

    public function next()
    {
        return response()->json($this->queueService->nextToServe(now()));
    }
    public function serving()
{
    return response()->json($this->queueService->currentlyServing());
}
}