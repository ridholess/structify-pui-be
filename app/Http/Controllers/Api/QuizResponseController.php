<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\QuizResponse;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class QuizResponseController extends Controller
{
    /**
     * Submit an open-ended answer (speaking recording or writing text).
     */
    public function store(Request $request)
    {
        $type = $request->input('type');

        $rules = [
            'question_id' => 'required|exists:questions,id',
            'type' => 'required|in:speaking,writing',
        ];

        if ($type === 'speaking') {
            $rules['audio'] = 'required|file|max:20480';
        } else {
            $rules['answer_text'] = 'required|string';
            $rules['word_count'] = 'sometimes|integer|min:0';
            $rules['time_spent_seconds'] = 'sometimes|integer|min:0';
        }

        $validated = $request->validate($rules);

        $data = [
            'user_id' => $request->user()->id,
            'question_id' => $validated['question_id'],
            'type' => $type,
            'status' => 'pending',
        ];

        if ($type === 'speaking') {
            $data['audio_path'] = $request->file('audio')->store('responses/speaking', 'public');
        } else {
            $data['answer_text'] = $validated['answer_text'];
            // Store word count if provided
            if (isset($validated['word_count'])) {
                $data['word_count'] = $validated['word_count'];
            }
            // Store time spent if provided
            if (isset($validated['time_spent_seconds'])) {
                $data['time_spent_seconds'] = $validated['time_spent_seconds'];
            }
        }

        $response = QuizResponse::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Answer submitted for review',
            'data' => $response,
        ], 201);
    }

    /**
     * List the authenticated student's own submissions (with review status).
     */
    public function index(Request $request)
    {
        $responses = QuizResponse::where('user_id', $request->user()->id)
            ->with('question:id,question,type')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $responses,
        ]);
    }

    /**
     * Get all quiz responses grouped by student (Admin only)
     */
    public function groupedByStudent(Request $request)
    {
        // Get all students who have submitted responses
        $studentsWithResponses = User::whereHas('quizResponses')
            ->withCount([
                'quizResponses as total_responses',
                'quizResponses as pending_responses' => function ($query) {
                    $query->where('status', 'pending');
                },
                'quizResponses as reviewed_responses' => function ($query) {
                    $query->where('status', 'reviewed');
                },
            ])
            ->with(['quizResponses' => function ($query) {
                $query->with('question:id,question,type')
                    ->latest()
                    ->limit(5); // Get latest 5 responses per student
            }])
            ->get()
            ->map(function ($user) {
                return [
                    'user_id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'total_responses' => $user->total_responses,
                    'pending_responses' => $user->pending_responses,
                    'reviewed_responses' => $user->reviewed_responses,
                    'latest_responses' => $user->quizResponses,
                    'last_submission' => $user->quizResponses->first()?->created_at,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $studentsWithResponses,
        ]);
    }

    /**
     * Get all responses for a specific student (Admin only)
     */
    public function studentResponses(Request $request, $userId)
    {
        $request->validate([
            'status' => 'sometimes|in:pending,reviewed',
            'type' => 'sometimes|in:speaking,writing',
        ]);

        $query = QuizResponse::where('user_id', $userId)
            ->with(['question:id,question,type', 'user:id,name,email']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $responses = $query->latest()->get();

        return response()->json([
            'success' => true,
            'data' => $responses,
        ]);
    }

    /**
     * Update (review) a response with score and feedback (Admin only)
     */
    public function review(Request $request, $responseId)
    {
        $validated = $request->validate([
            'score' => 'required|integer|min:0|max:100',
            'feedback' => 'nullable|string',
        ]);

        $response = QuizResponse::findOrFail($responseId);

        $response->update([
            'status' => 'reviewed',
            'score' => $validated['score'],
            'feedback' => $validated['feedback'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Response reviewed successfully',
            'data' => $response->load(['question:id,question,type', 'user:id,name,email']),
        ]);
    }
}
