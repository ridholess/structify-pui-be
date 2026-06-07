<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\QuizSession;

class DashboardController extends Controller
{
    public function index()
    {
        $totalStudents = User::where('role', 'student')->count();
        $totalQuizzes = QuizSession::count();
        $avgScore = QuizSession::whereNotNull('score')->avg('score') ?? 0;
        
        $completedQuizzes = QuizSession::where('status', 'completed')->count();
        $completionRate = $totalQuizzes > 0 ? round(($completedQuizzes / $totalQuizzes) * 100) : 0;

        $recentActivities = QuizSession::with(['user', 'module'])
            ->latest('updated_at')
            ->take(5)
            ->get()
            ->map(function ($session) {
                return [
                    'id' => $session->id,
                    'name' => $session->user ? $session->user->name : 'Unknown User',
                    'action' => $session->status === 'completed' ? 'completed' : 'started',
                    'target' => $session->module ? $session->module->name : 'Unknown Module',
                    'time' => $session->updated_at->diffForHumans(),
                    'score' => $session->score !== null ? $session->score . '' : null,
                ];
            });

        return Inertia::render('dashboard', [
            'stats' => [
                'totalStudents' => number_format($totalStudents),
                'totalQuizzes' => number_format($totalQuizzes),
                'avgScore' => number_format($avgScore, 1),
                'completionRate' => $completionRate . '%',
            ],
            'activities' => $recentActivities
        ]);
    }
}
