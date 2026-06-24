<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $customers = Customer::where('user_id', Auth::id())
            ->withCount('invoices')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%"))
            ->latest()
            ->get();

        return Inertia::render('Customers/Index', [
            'customers' => $customers,
            'filters'   => $request->only(['search']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'nullable|email',
            'phone'      => 'nullable|string|max:30',
            'address'    => 'nullable|string',
            'city'       => 'nullable|string|max:100',
            'country'    => 'nullable|string|max:100',
            'tax_number' => 'nullable|string|max:50',
        ]);

        Customer::create([
            'user_id'    => Auth::id(),
            'name'       => $request->name,
            'email'      => $request->email,
            'phone'      => $request->phone,
            'address'    => $request->address,
            'city'       => $request->city,
            'country'    => $request->country,
            'tax_number' => $request->tax_number,
        ]);

        return redirect()->route('customers.index')
            ->with('success', 'Customer added successfully!');
    }

    public function update(Request $request, Customer $customer)
    {
        // $this->authorize('update', $customer);

        $request->validate([
            'name'       => 'required|string|max:255',
            'email'      => 'nullable|email',
            'phone'      => 'nullable|string|max:30',
            'address'    => 'nullable|string',
            'city'       => 'nullable|string|max:100',
            'country'    => 'nullable|string|max:100',
            'tax_number' => 'nullable|string|max:50',
        ]);

        $customer->update($request->only([
            'name', 'email', 'phone', 'address', 'city', 'country', 'tax_number',
        ]));

        return redirect()->route('customers.index')
            ->with('success', 'Customer updated successfully!');
    }

    public function destroy(Customer $customer)
    {
        // $this->authorize('delete', $customer);
        $customer->delete();

        return redirect()->route('customers.index')
            ->with('success', 'Customer deleted successfully!');
    }
}
