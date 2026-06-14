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
            'answers' => 'sometimes|array',
            'answers.*.question_id' => 'required_with:answers|exists:questions,id',
            'answers.*.user_answer' => 'required_with:answers|in:A,B,C,D',
            'answers.*.is_correct' => 'required_with:answers|boolean',
        ]);

        // Create quiz session
        $quizSession = QuizSession::create([
            'user_id' => $request->user()->id,
            'module_id' => $request->module_id,
            'score' => $request->score,
            'start_time' => now(),
            'end_time' => now(),
            'status' => 'completed',
        ]);

        // Store individual answers if provided
        if ($request->has('answers') && is_array($request->answers)) {
            foreach ($request->answers as $answer) {
                \App\Models\UserAnswer::create([
                    'quiz_session_id' => $quizSession->id,
                    'question_id' => $answer['question_id'],
                    'user_answer' => $answer['user_answer'],
                    'is_correct' => $answer['is_correct'],
                ]);
            }
        }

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
