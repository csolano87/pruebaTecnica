<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\{AuthController, AccountController};
use App\Http\Middleware\ActiveSession;

Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('forgot-password', [AuthController::class, 'forgot']);
    Route::post('reset-password', [AuthController::class, 'reset']);
});
Route::middleware(['auth:sanctum', ActiveSession::class])->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);
    
    Route::get('persons', [AccountController::class, 'people']);
    Route::post('persons', [AccountController::class, 'createPerson']);
    Route::get('persons/available', [
        AccountController::class,
        'availablePeople'
    ]);
    Route::get('persons/{person}', [AccountController::class, 'person']);
    Route::put('persons/{person}', [AccountController::class, 'updatePerson']);
    Route::delete('persons/{person}', [AccountController::class, 'deletePerson']);
    Route::get('users', [AccountController::class, 'users']);
    Route::post('users', [AccountController::class, 'createUser']);
    Route::post('users/import', [AccountController::class, 'import']);
    Route::get('users/{user}', [AccountController::class, 'user']);
    Route::put('users/{user}', [AccountController::class, 'updateUser']);
    Route::delete('users/{user}', [AccountController::class, 'deleteUser']);
    Route::patch('users/{user}/unlock', [AccountController::class, 'unlock']);
    Route::get('menus', [AccountController::class, 'menus']);
    Route::get('dashboard', [AccountController::class, 'dashboard']);
    
});
