<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuizResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuizResponseController extends Controller
{
    public function index(Request $request)
    {
        $filters = [
            'type' => $request->query('type', ''),
            'status' => $request->query('status', ''),
        ];

        $responses = QuizResponse::with(['user:id,name,email', 'question:id,question,type'])
            ->when($filters['type'], fn ($q, $type) => $q->where('type', $type))
            ->when($filters['status'], fn ($q, $status) => $q->where('status', $status))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Admin/Responses/Index', [
            'responses' => $responses,
            'filters' => $filters,
        ]);
    }

    /**
     * Save the admin's review (score + feedback) and mark as reviewed.
     */
    public function update(Request $request, QuizResponse $response)
    {
        $validated = $request->validate([
            'score' => 'nullable|integer|min:0|max:100',
            'feedback' => 'nullable|string',
        ]);

        $response->update([
            'score' => $validated['score'] ?? null,
            'feedback' => $validated['feedback'] ?? null,
            'status' => 'reviewed',
        ]);

        return redirect()->back()->with('success', 'Review saved successfully.');
    }
}
