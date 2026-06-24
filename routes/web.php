<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\PlantController;
use App\Http\Controllers\SettingController;
use Illuminate\Support\Facades\Route;

// Auth routes
Route::middleware('guest')->group(function () {
    Route::get('/login',    [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login',   [AuthController::class, 'login']);
    Route::get('/register', [AuthController::class, 'showRegister'])->name('signup');
    Route::post('/register',[AuthController::class, 'register']);

    // Password reset
    Route::get('/forgot-password',  [PasswordResetController::class, 'create'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'store'])->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'edit'])->name('password.reset');
    Route::post('/reset-password',  [PasswordResetController::class, 'update'])->name('password.update');
});

Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Protected routes
Route::middleware('auth')->group(function () {

    // Invoices
    Route::get('/',                                         [InvoiceController::class, 'index'])->name('invoices.index');
    Route::get('/invoices/create',                          [InvoiceController::class, 'create'])->name('invoices.create');
    Route::post('/invoices',                                [InvoiceController::class, 'store'])->name('invoices.store');
    Route::get('/invoices/{invoice}',                       [InvoiceController::class, 'show'])->name('invoices.show');
    Route::get('/invoices/{invoice}/edit',                  [InvoiceController::class, 'edit'])->name('invoices.edit');
    Route::put('/invoices/{invoice}',                       [InvoiceController::class, 'update'])->name('invoices.update');
    Route::delete('/invoices/{invoice}',                    [InvoiceController::class, 'destroy'])->name('invoices.destroy');
    Route::get('/invoices/{invoice}/print',                 [InvoiceController::class, 'print'])->name('print');

    // Plants
    Route::get('/plants',                                   [PlantController::class, 'index'])->name('plants.index');
    Route::post('/plants',                                  [PlantController::class, 'store'])->name('plants.store');
    Route::put('/plants/{plant}',                           [PlantController::class, 'update'])->name('plants.update');
    Route::delete('/plants/{plant}',                        [PlantController::class, 'destroy'])->name('plants.destroy');

    // Customers
    Route::get('/customers',                                [CustomerController::class, 'index'])->name('customers.index');
    Route::post('/customers',                               [CustomerController::class, 'store'])->name('customers.store');
    Route::put('/customers/{customer}',                     [CustomerController::class, 'update'])->name('customers.update');
    Route::delete('/customers/{customer}',                  [CustomerController::class, 'destroy'])->name('customers.destroy');

    // Settings
    Route::get('/settings',                                 [SettingController::class, 'index'])->name('settings.index');
    Route::post('/settings',                                [SettingController::class, 'update'])->name('settings.update');
});
