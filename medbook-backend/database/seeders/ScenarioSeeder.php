<?php

namespace Database\Seeders;

use App\Models\Customer;
use Illuminate\Database\Seeder;

class ScenarioSeeder extends Seeder
{
    public function run(): void
    {
        Customer::create([
            'name' => 'Peter',
            'service_required' => 'General',
            'original_arrival_at' => '2026-08-20 09:45:00',
            'original_priority' => 'Normal',
        ]);

        Customer::create([
            'name' => 'Susan',
            'service_required' => 'General',
            'original_arrival_at' => '2026-08-20 10:25:00',
            'original_priority' => 'Priority',
        ]);

        Customer::create([
            'name' => 'Daniel',
            'service_required' => 'General',
            'original_arrival_at' => '2026-08-20 10:50:00',
            'original_priority' => 'Normal',
        ]);

        Customer::create([
            'name' => 'Mary',
            'service_required' => 'General',
            'original_arrival_at' => '2026-08-20 11:01:00',
            'original_priority' => 'Emergency',
        ]);

        Customer::create([
            'name' => 'John',
            'service_required' => 'General',
            'original_arrival_at' => '2026-08-20 11:04:00',
            'original_priority' => 'Emergency',
        ]);
    }
}