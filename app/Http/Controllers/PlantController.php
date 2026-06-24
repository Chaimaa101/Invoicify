<?php

namespace App\Http\Controllers;

use App\Models\Plant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class PlantController extends Controller
{
    public function index(Request $request)
    {
        $plants = Plant::query()
            ->when($request->search, fn($q, $s) => $q->where('name', 'like', "%$s%")
                ->orWhere('sku', 'like', "%$s%")
                ->orWhere('category', 'like', "%$s%"))
            ->when($request->category, fn($q, $c) => $q->where('category', $c))
            ->latest()
            ->get();

        $categories = Plant::distinct()->pluck('category')->filter()->values();

        return Inertia::render('Plants/Index', [
            'plants'     => $plants,
            'categories' => $categories,
            'filters'    => $request->only(['search', 'category']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'sku'         => 'nullable|string|unique:plants,sku',
            'description' => 'nullable|string',
            'unit_price'  => 'required|numeric|min:0',
            'unit'        => 'required|string',
            'tax_rate'    => 'nullable|numeric|min:0|max:100',
            'stock'       => 'nullable|integer|min:0',
            'category'    => 'nullable|string|max:100',
            'image'       => 'nullable|image|max:2048',
            'is_active'   => 'boolean',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('plants', 'public');
        }

        Plant::create([
            'name'        => $request->name,
            'sku'         => $request->sku,
            'description' => $request->description,
            'unit_price'  => $request->unit_price,
            'unit'        => $request->unit,
            'tax_rate'    => $request->tax_rate ?? 0,
            'stock'       => $request->stock ?? 0,
            'category'    => $request->category,
            'image_path'  => $imagePath,
            'is_active'   => $request->boolean('is_active', true),
        ]);

        return redirect()->route('plants.index')
            ->with('success', 'Plant product added successfully!');
    }

    public function update(Request $request, Plant $plant)
    {
        $request->validate([
            'name'        => 'required|string|max:255',
            'sku'         => 'nullable|string|unique:plants,sku,' . $plant->id,
            'description' => 'nullable|string',
            'unit_price'  => 'required|numeric|min:0',
            'unit'        => 'required|string',
            'tax_rate'    => 'nullable|numeric|min:0|max:100',
            'stock'       => 'nullable|integer|min:0',
            'category'    => 'nullable|string|max:100',
            'image'       => 'nullable|image|max:2048',
            'is_active'   => 'boolean',
        ]);

        if ($request->hasFile('image')) {
            if ($plant->image_path) {
                Storage::disk('public')->delete($plant->image_path);
            }
            $plant->image_path = $request->file('image')->store('plants', 'public');
        }

        $plant->update([
            'name'        => $request->name,
            'sku'         => $request->sku,
            'description' => $request->description,
            'unit_price'  => $request->unit_price,
            'unit'        => $request->unit,
            'tax_rate'    => $request->tax_rate ?? 0,
            'stock'       => $request->stock ?? 0,
            'category'    => $request->category,
            'is_active'   => $request->boolean('is_active', true),
        ]);

        return redirect()->route('plants.index')
            ->with('success', 'Plant product updated successfully!');
    }

    public function destroy(Plant $plant)
    {
        if ($plant->image_path) {
            Storage::disk('public')->delete($plant->image_path);
        }
        $plant->delete();

        return redirect()->route('plants.index')
            ->with('success', 'Plant product deleted successfully!');
    }
}
