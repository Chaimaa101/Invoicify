<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Settings>
 */
class SettingsFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'company_id' => \App\Models\Company::factory(),
            'invoice_prefix' => 'INV',
            'backbround_logo' => fake()->boolean(50) ? fake()->imageUrl(200, 200, 'business', true) : null,
            'footer_note' => fake()->optional()->sentence(),
            'primary_color' => fake()->hexColor(),
        ];
    }
}
