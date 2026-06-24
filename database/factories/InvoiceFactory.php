<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Invoice>
 */
class InvoiceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'number' => 'INV-' . $this->faker->unique()->numberBetween(1000, 9999),
            'company_id' => \App\Models\Company::factory(),
            'user_id' => \App\Models\User::factory(),
            'customer_id' => \App\Models\Customer::factory(),
            'issue_date' => $this->faker->date(),
            'due_date' => $this->faker->date(),
            'subtotal' => $this->faker->randomFloat(2, 100, 1000),
            'tax_percent' => $this->faker->randomFloat(2, 0, 20),
            'tax_amount' => $this->faker->randomFloat(2, 0, 200),
            'discount_percent' => $this->faker->randomFloat(2, 0, 20),
            'discount_amount' => $this->faker->randomFloat(2, 0, 200),
            'total' => $this->faker->randomFloat(2, 100 , 1200),
            'status' => $this->faker->randomElement(['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled']),
            'notes' => $this->faker->optional()->paragraph(),
            'type' => $this->faker->randomElement(['invoice', 'devis']),
            
        ];
    }
}
