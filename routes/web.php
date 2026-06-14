<?php

use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModuleController;
use App\Http\Controllers\Admin\QuestionController;
use App\Http\Controllers\Admin\ListeningAudioController;
use App\Http\Controllers\Admin\ResponseController;
use App\Http\Controllers\Admin\StudentController;

Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::resource('modules', ModuleController::class);
    Route::resource('questions', QuestionController::class);
    Route::resource('listening-audios', ListeningAudioController::class);

    // Response/Submission Review Routes
    // Default: grouped by student view
    Route::get('responses', [ResponseController::class, 'groupedByStudent'])->name('responses.index');
    Route::get('responses/all', [ResponseController::class, 'index'])->name('responses.all');
    Route::get('responses/grouped', [ResponseController::class, 'groupedByStudent'])->name('responses.grouped');
    Route::get('responses/student/{userId}', [ResponseController::class, 'studentResponses'])->name('responses.student');
    Route::put('responses/{response}', [ResponseController::class, 'update'])->name('responses.update');
    
    Route::resource('students', StudentController::class);
    Route::get('students/{student}/sessions', [StudentController::class, 'sessions'])->name('students.sessions');
});

require __DIR__.'/settings.php';
