<?php

namespace Database\Factories;

use FontLib\Table\Type\name;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Company>
 */
class CompanyFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return[
            'name' => fake()->company(),
            'slug' => fake()->name(), 
            'address' => fake()->address(),
            'email' => fake()->companyEmail(),
            'phone' => fake()->phoneNumber(),
            'logo' => fake()->imageUrl(200, 200, 'business', true),
            'currency' => fake()->randomElement(['USD', 'EUR', 'GBP', 'MAD']),
            'timezone' => fake()->randomElement(['Africa/Casablanca', 'UTC', 'America/New_York', 'Europe/London']),     
            'stripe_id' => null,
            'pm_type' => null,
            'pm_last_four' => null,
            'trial_ends_at' => null,    
        ];
    }
}
