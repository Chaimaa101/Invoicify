<?php

namespace App\Http\Controllers;

use App\Models\Plants;
use App\Http\Requests\StorePlantsRequest;
use App\Http\Requests\UpdatePlantsRequest;
use Illuminate\Http\Request;

class PlantsController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePlantsRequest $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Plants $plants)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Plants $plants)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePlantsRequest $request, Plants $plants)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Plants $plants)
    {
        //
    }
    public function search(Request $request)
{
    $query = $request->get('q');

    return Plants::where(function ($q) use ($query) {
            $q->where('name', 'LIKE', "%{$query}%")
              ->orWhere('scientific_name', 'LIKE', "%{$query}%");
        })
        ->limit(10)
        ->get(['id', 'name', 'scientific_name', 'price', 'image']);
}
}
