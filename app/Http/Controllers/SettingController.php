<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class SettingController extends Controller
{
    public function index()
    {
        $settings = Setting::firstOrCreate(
            ['user_id' => Auth::id()],
            ['default_currency' => 'MAD', 'default_tax_rate' => 20]
        );

        return Inertia::render('Settings/Index', [
            'settings' => $settings,
        ]);
    }

    public function update(Request $request)
    {
        $request->validate([
            'company_name'    => 'nullable|string|max:255',
            'company_email'   => 'nullable|email',
            'company_phone'   => 'nullable|string|max:30',
            'company_address' => 'nullable|string',
            'company_city'    => 'nullable|string|max:100',
            'company_country' => 'nullable|string|max:100',
            'tax_number'      => 'nullable|string|max:50',
            'default_currency'  => 'nullable|string|max:10',
            'default_tax_rate'  => 'nullable|numeric|min:0|max:100',
            'invoice_terms'   => 'nullable|string',
            'invoice_notes'   => 'nullable|string',
            'logo'            => 'nullable|image|max:2048',
        ]);

        $settings = Setting::firstOrCreate(['user_id' => Auth::id()]);

        if ($request->hasFile('logo')) {
            if ($settings->logo_path) {
                Storage::disk('public')->delete($settings->logo_path);
            }
            $settings->logo_path = $request->file('logo')->store('logos', 'public');
        }

        $settings->update([
            'company_name'    => $request->company_name,
            'company_email'   => $request->company_email,
            'company_phone'   => $request->company_phone,
            'company_address' => $request->company_address,
            'company_city'    => $request->company_city,
            'company_country' => $request->company_country,
            'tax_number'      => $request->tax_number,
            'default_currency'  => $request->default_currency ?? 'MAD',
            'default_tax_rate'  => $request->default_tax_rate ?? 20,
            'invoice_terms'   => $request->invoice_terms,
            'invoice_notes'   => $request->invoice_notes,
        ]);

        return redirect()->route('settings.index')
            ->with('success', 'Settings saved successfully!');
    }
}
