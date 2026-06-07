<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuizSession;
use Illuminate\Http\Request;

class QuizSessionController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'module_id' => 'required|exists:modules,id',
            'score' => 'required|integer',
        ]);

        $quizSession = QuizSession::create([
            'user_id' => $request->user()->id,
            'module_id' => $request->module_id,
            'score' => $request->score,
            'start_time' => now(),
            'end_time' => now(),
            'status' => 'completed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Score submitted successfully',
            'data' => $quizSession
        ]);
    }

    public function history(Request $request)
    {
        $sessions = QuizSession::where('user_id', $request->user()->id)
            ->with('module:id,title')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $sessions
        ]);
    }
}
