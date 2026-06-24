<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Plant;
use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class InvoiceController extends Controller
{
    public function index()
    {
        $invoices = Invoice::where('user_id', Auth::id())
            ->with('customer')
            ->latest()
            ->get();

        return Inertia::render('HomePage', [
            'invoices' => $invoices,
        ]);
    }

    public function create()
    {
        $plants    = Plant::where('is_active', true)->get();
        $customers = Customer::where('user_id', Auth::id())->get();
        $settings  = Setting::where('user_id', Auth::id())->first();
        $nextNumber = $this->generateInvoiceNumber();

        return Inertia::render('Invoices/CreateInvoice', [
            'plants'     => $plants,
            'customers'  => $customers,
            'settings'   => $settings,
            'nextNumber' => $nextNumber,
        ]);
    }

  public function store(Request $request)
{
$request->validate([
    'number'                      => 'required|string|unique:invoices,number',
    'date'                        => 'required|date',
    'due_date'                    => 'required|date|after_or_equal:date',
    'status'                      => 'required|in:Unpaid,Pending,Paid',
    'currency'                    => 'required|string',
    'customer.name'               => 'required|string|max:255',
    'customer.email'              => 'nullable|email',
    'customer.address'            => 'nullable|string',
    'invoice_items'                => 'required|array|min:1',
    'invoice_items.*.description'  => 'required|string',
    'invoice_items.*.quantity'     => 'required|numeric|min:0.01',
    'invoice_items.*.unit_price'   => 'required|numeric|min:0',
]);
    // Handle logo upload
    $logoPath = null;
    if ($request->hasFile('logo')) {
        $logoPath = $request->file('logo')->store('logos', 'public');
    }

    // Upsert customer
    $customerData = $request->input('customer', []);

    if (empty($customerData['name'])) {
        return back()->withErrors(['customer' => 'Customer name is required.'])->withInput();
    }

    $customer = Customer::updateOrCreate(
        ['user_id' => Auth::id(), 'name' => $customerData['name']],
        [
            'email'   => $customerData['email'] ?? null,
            'address' => $customerData['address'] ?? null,
        ]
    );

    // Create invoice
    $invoice = Invoice::create([
        'user_id'     => Auth::id(),
        'customer_id' => $customer->id,
        'number'      => $request->number,
        'date'        => $request->date,
        'due_date'    => $request->due_date,
        'status'      => $request->status,
        'subtotal'    => $request->subtotal ?? 0,
        'tax_rate'    => $request->tax_rate ?? 0,
        'discount'    => $request->discount ?? 0,
        'total'       => $request->total ?? 0,
        'currency'    => $request->currency,
        'notes'       => $request->notes,
        'logo_path'   => $logoPath,
    ]);

    // Create items
   $items = $request->input('invoice_items', []);

    if (empty($items)) {
        return back()->withErrors(['invoice_items' => 'At least one invoice item is required.'])->withInput();
    }
    foreach ($items as $item) {
        if (empty($item['description']) || !isset($item['quantity']) || $item['quantity'] <= 0 || !isset($item['unit_price'])) {
            return back()->withErrors(['invoice_items' => 'Each item needs a description, a quantity greater than 0, and a unit price.'])->withInput();
        }
    }

    foreach ($items as $item) {
        $lineTotal = $item['quantity'] * $item['unit_price'];
        InvoiceItem::create([
            'invoice_id'  => $invoice->id,
            'plant_id'    => $item['plant_id'] ?? null,
            'description' => $item['description'],
            'quantity'    => $item['quantity'],
            'unit'        => $item['unit'] ?? 'piece',
            'unit_price'  => $item['unit_price'],
            'tax_rate'    => $item['tax_rate'] ?? 0,
            'line_total'  => $lineTotal,
        ]);
    }

    return redirect()->route('invoices.index')
        ->with('success', 'Invoice created successfully!');
}

    public function show(Invoice $invoice)
    {
        // $this->authorize('view', $invoice);

        $invoice->load(['customer', 'items.plant', 'user']);
        $settings = Setting::where('user_id', Auth::id())->first();

        return Inertia::render('Invoices/PrintInvoice', [
            'invoice'  => $invoice,
            'settings' => $settings,
        ]);
    }

    public function edit(Invoice $invoice)
    {
        // $this->authorize('update', $invoice);

        $invoice->load(['customer', 'items.plant']);
        $plants    = Plant::where('is_active', true)->get();
        $customers = Customer::where('user_id', Auth::id())->get();

        return Inertia::render('Invoices/CreateInvoice', [
    'invoice' => $invoice,
    'plants' => $plants,
    'customers' => $customers,

]);
    }

    public function update(Request $request, Invoice $invoice)
    {
        // $this->authorize('update', $invoice);

        $request->validate([
            'number'   => 'required|string|unique:invoices,number,' . $invoice->id,
            'date'     => 'required|date',
            'due_date' => 'required|date|after_or_equal:date',
            'status'   => 'required|in:Unpaid,Pending,Paid',
            'currency' => 'required|string',
        ]);

        // Handle logo upload
        if ($request->hasFile('logo')) {
            if ($invoice->logo_path) {
                Storage::disk('public')->delete($invoice->logo_path);
            }
            $logoPath = $request->file('logo')->store('logos', 'public');
            $invoice->logo_path = $logoPath;
        }

        // Upsert customer
        $customerData = is_string($request->customer)
            ? json_decode($request->customer, true)
            : $request->input('customer', []);

        $customer = Customer::updateOrCreate(
            ['user_id' => Auth::id(), 'name' => $customerData['name']],
            [
                'email'   => $customerData['email'] ?? null,
                'address' => $customerData['address'] ?? null,
            ]
        );

        $invoice->update([
            'customer_id' => $customer->id,
            'number'      => $request->number,
            'date'        => $request->date,
            'due_date'    => $request->due_date,
            'status'      => $request->status,
            'subtotal'    => $request->subtotal ?? 0,
            'tax_rate'    => $request->tax_rate ?? 0,
            'discount'    => $request->discount ?? 0,
            'total'       => $request->total ?? 0,
            'currency'    => $request->currency,
            'notes'       => $request->notes,
        ]);

        // Handle deleted items
        $deletedItems = is_string($request->deleted_items)
            ? json_decode($request->deleted_items, true)
            : ($request->deleted_items ?? []);
        if (!empty($deletedItems)) {
            InvoiceItem::whereIn('id', $deletedItems)
                ->where('invoice_id', $invoice->id)
                ->delete();
        }

        // Upsert invoice items
        $items = is_string($request->invoice_items)
            ? json_decode($request->invoice_items, true)
            : ($request->invoice_items ?? []);

        foreach ($items as $item) {
            $lineTotal = $item['quantity'] * $item['unit_price'];
            $isNew = strlen((string)($item['id'] ?? '')) <= 13; // timestamp IDs = new

            if (isset($item['id']) && !$isNew) {
                InvoiceItem::where('id', $item['id'])
                    ->where('invoice_id', $invoice->id)
                    ->update([
                        'description' => $item['description'],
                        'quantity'    => $item['quantity'],
                        'unit_price'  => $item['unit_price'],
                        'line_total'  => $lineTotal,
                    ]);
            } else {
                InvoiceItem::create([
                    'invoice_id'  => $invoice->id,
                    'plant_id'    => $item['plant_id'] ?? null,
                    'description' => $item['description'],
                    'quantity'    => $item['quantity'],
                    'unit'        => $item['unit'] ?? 'piece',
                    'unit_price'  => $item['unit_price'],
                    'tax_rate'    => $item['tax_rate'] ?? 0,
                    'line_total'  => $lineTotal,
                ]);
            }
        }

        return redirect()->route('invoices.index')
            ->with('success', 'Invoice updated successfully!');
    }

    public function destroy(Invoice $invoice)
    {
        // $this->authorize('delete', $invoice);

        if ($invoice->logo_path) {
            Storage::disk('public')->delete($invoice->logo_path);
        }
        $invoice->delete();

        return redirect()->route('invoices.index')
            ->with('success', 'Invoice deleted successfully!');
    }

    public function print(Invoice $invoice)
    {
        // $this->authorize('view', $invoice);

        $invoice->load(['customer', 'items.plant', 'user']);
        $settings = Setting::where('user_id', Auth::id())->first();

        return Inertia::render('Invoices/PrintInvoice', [
            'invoice'  => $invoice,
            'settings' => $settings,
        ]);
    }

    private function generateInvoiceNumber(): string
    {
        $year  = date('Y');
        $last  = Invoice::where('user_id', Auth::id())
            ->whereYear('created_at', $year)
            ->count();
        return 'INV-' . $year . '-' . str_pad($last + 1, 4, '0', STR_PAD_LEFT);
    }
}
