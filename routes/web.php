<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModuleController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\StudentController;

Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::resource('modules', ModuleController::class);
    Route::resource('questions', QuestionController::class);
    
    Route::resource('students', StudentController::class);
    Route::get('students/{student}/sessions', [StudentController::class, 'sessions'])->name('students.sessions');
});

require __DIR__.'/settings.php';
