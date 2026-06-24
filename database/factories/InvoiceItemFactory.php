<?php

namespace Database\Factories;

use App\Models\Company;
use App\Models\Invoice;
use App\Models\Plants;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\App;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\InvoiceItem>
 */
class InvoiceItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'company_id' => Company::factory(),
            'invoice_id' => Invoice::factory(),
            'plant_id' => Plants::factory(),
            'description' => fake()->sentence(),
            'quantity' => fake()->numberBetween(1, 10),
            'unit_price' => fake()->randomFloat(2, 5, 100),
            'discount_percent' => fake()->randomFloat(2, 0, 20),
            'discount_amount' => function (array $attributes) {
                return ($attributes['quantity'] * $attributes['unit_price']) * ($attributes['discount_percent'] / 100);
            },      
            'subtotal' => function (array $attributes) {
                return ($attributes['quantity'] * $attributes['unit_price']) - (($attributes['quantity'] * $attributes['unit_price']) * ($attributes['discount_percent'] / 100));
            },  
             'total' => function (array $attributes) {
                return ($attributes['quantity'] * $attributes['unit_price']) - (($attributes['quantity'] * $attributes['unit_price']) * ($attributes['discount_percent'] / 100));
            },


        ];
    }
}
