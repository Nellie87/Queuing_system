<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class CustomerFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => $this->faker->firstName(),
            'service_required' => 'General',
            'original_arrival_at' => now(),
            'original_priority' => $this->faker->randomElement(['Normal', 'Priority', 'Emergency']),
            'status' => 'Waiting',
        ];
    }
}