<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Plants>
 */
class PlantsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->word(),
            'scientific_name' => fake()->word(),
            'description' => fake()->sentence(),    
            'price' => fake()->randomFloat(2, 5, 100),
            'stock' => fake()->numberBetween(0, 100),
            'image' => fake()->imageUrl(400, 400, 'nature', true),
            'is_available' => fake()->boolean(80), // 80% chance of being available
            'company_id' => \App\Models\Company::factory(), // Create a company and associate it
           
        ];
    }
}
