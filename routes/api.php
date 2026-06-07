<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);
    Route::put('/user', [AuthController::class, 'update']);
    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::get('/modules', [\App\Http\Controllers\Api\ModuleController::class, 'index']);
    Route::get('/modules/{module}/questions', [\App\Http\Controllers\Api\QuestionController::class, 'index']);
    Route::get('/skills/{skill}/questions', [\App\Http\Controllers\Api\QuestionController::class, 'bySkill']);
    Route::post('/quiz-sessions', [\App\Http\Controllers\Api\QuizSessionController::class, 'store']);
    Route::get('/quiz-sessions', [\App\Http\Controllers\Api\QuizSessionController::class, 'history']);
});
