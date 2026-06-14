<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuizResponse;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ResponseController extends Controller
{
    /**
     * Display paginated list of all responses
     */
    public function index(Request $request)
    {
        $query = QuizResponse::with(['user:id,name,email', 'question:id,question,type']);

        // Filter by type
        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }

        // Filter by status
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $responses = $query->latest()->paginate(20)->withQueryString();

        return Inertia::render('Admin/Responses/Index', [
            'responses' => $responses,
            'filters' => $request->only(['type', 'status']),
        ]);
    }

    /**
     * Display students grouped by their submissions
     */
    public function groupedByStudent()
    {
        $students = User::whereHas('quizResponses')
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
                    ->limit(5);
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

        return Inertia::render('Admin/Responses/GroupedByStudent', [
            'students' => $students,
        ]);
    }

    /**
     * Display all responses for a specific student
     */
    public function studentResponses($userId)
    {
        $user = User::findOrFail($userId);

        $responses = QuizResponse::where('user_id', $userId)
            ->with('question:id,question,type')
            ->latest()
            ->get();

        return Inertia::render('Admin/Responses/StudentDetail', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ],
            'responses' => $responses,
        ]);
    }

    /**
     * Update (review) a response
     */
    public function update(Request $request, $responseId)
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

        return redirect()->back()->with('success', 'Response reviewed successfully.');
    }
}
