<?php

use App\Http\Controllers\CustomerController;
use Illuminate\Support\Facades\Route;

Route::get('/customers', [CustomerController::class, 'index']);
Route::post('/customers', [CustomerController::class, 'store']);
Route::patch('/customers/{customer}/status', [CustomerController::class, 'updateStatus']);
Route::get('/customers/next', [CustomerController::class, 'next']);

Route::get('/customers/serving', [CustomerController::class, 'serving']);