<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\QuizSession;
use App\Models\UserAnswer;
use App\Models\QuizResponse;
use App\Models\Question;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class StatsController extends Controller
{
    /**
     * Get leaderboard - top 50 users by total quiz score
     */
    public function leaderboard(Request $request)
    {
        $leaderboard = User::withSum('quizSessions', 'score')
            ->having('quiz_sessions_sum_score', '>', 0)
            ->orderByDesc('quiz_sessions_sum_score')
            ->limit(50)
            ->get()
            ->map(function ($user, $index) {
                return [
                    'rank' => $index + 1,
                    'id' => $user->id,
                    'name' => $user->name,
                    'score' => (int) $user->quiz_sessions_sum_score,
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $leaderboard
        ]);
    }

    /**
     * Get comprehensive user statistics including:
     * - Skill-based progress (Listening, Reading, Speaking, Writing)
     * - Overall statistics (accuracy, study time, streak)
     * - Recent activity history
     */
    public function progress(Request $request)
    {
        $user = $request->user();
        
        // Get skill-based statistics
        $skills = $this->getSkillStatistics($user->id);
        
        // Get overall statistics
        $overall = $this->getOverallStatistics($user->id);
        
        // Get recent activities
        $activities = $this->getRecentActivities($user->id);

        return response()->json([
            'success' => true,
            'message' => 'Statistics retrieved successfully',
            'data' => [
                'skills' => $skills,
                'overall' => $overall,
                'activities' => $activities,
            ]
        ]);
    }

    /**
     * Calculate statistics per skill type
     */
    private function getSkillStatistics(int $userId): array
    {
        $skillTypes = ['listening', 'reading', 'speaking', 'writing'];
        $skills = [];

        foreach ($skillTypes as $type) {
            // Get total questions available for this skill type
            $totalQuestions = Question::where('type', $type)->count();

            // For multiple choice questions (listening, reading)
            if (in_array($type, ['listening', 'reading'])) {
                $answeredData = DB::table('user_answers')
                    ->join('questions', 'user_answers.question_id', '=', 'questions.id')
                    ->join('quiz_sessions', 'user_answers.quiz_session_id', '=', 'quiz_sessions.id')
                    ->where('quiz_sessions.user_id', $userId)
                    ->where('questions.type', $type)
                    ->selectRaw('COUNT(DISTINCT user_answers.question_id) as answered, 
                                SUM(CASE WHEN user_answers.is_correct = 1 THEN 1 ELSE 0 END) as correct')
                    ->first();

                $answered = $answeredData->answered ?? 0;
                $correct = $answeredData->correct ?? 0;
                $percentage = $answered > 0 ? round(($correct / $answered) * 100) : 0;
                // Cap at 100
                $percentage = min($percentage, 100);
            }
            // For open-ended questions (speaking, writing) - use averaged scores
            else {
                $responseData = QuizResponse::where('user_id', $userId)
                    ->where('type', $type)
                    ->where('status', 'reviewed')
                    ->selectRaw('COUNT(DISTINCT question_id) as answered, 
                                AVG(score) as average_score')
                    ->first();

                $answered = $responseData->answered ?? 0;
                $percentage = $answered > 0 ? round($responseData->average_score ?? 0) : 0;
                // Cap at 100
                $percentage = min($percentage, 100);
            }

            $skills[] = [
                'skill' => ucfirst($type),
                'answered' => (int) $answered,
                'total' => (int) $totalQuestions,
                'percentage' => (int) $percentage,
            ];
        }

        return $skills;
    }

    /**
     * Calculate overall statistics
     */
    private function getOverallStatistics(int $userId): array
    {
        // Total questions in the system
        $totalQuestions = Question::count();

        // Total questions answered by user (unique questions)
        $totalAnswered = DB::table('user_answers')
            ->join('quiz_sessions', 'user_answers.quiz_session_id', '=', 'quiz_sessions.id')
            ->where('quiz_sessions.user_id', $userId)
            ->distinct('user_answers.question_id')
            ->count('user_answers.question_id');

        // Add reviewed quiz responses (speaking/writing)
        $totalAnswered += QuizResponse::where('user_id', $userId)
            ->where('status', 'reviewed')
            ->distinct('question_id')
            ->count('question_id');

        // Calculate accuracy using weighted average:
        // - For multiple choice: count correct answers
        // - For speaking/writing: use averaged scores
        
        // Multiple choice correct answers
        $mcCorrect = UserAnswer::join('quiz_sessions', 'user_answers.quiz_session_id', '=', 'quiz_sessions.id')
            ->where('quiz_sessions.user_id', $userId)
            ->where('user_answers.is_correct', 1)
            ->count();

        $mcTotal = UserAnswer::join('quiz_sessions', 'user_answers.quiz_session_id', '=', 'quiz_sessions.id')
            ->where('quiz_sessions.user_id', $userId)
            ->count();

        // Speaking/Writing averaged scores (treat score as percentage correct)
        $responseStats = QuizResponse::where('user_id', $userId)
            ->where('status', 'reviewed')
            ->selectRaw('COUNT(*) as total, AVG(score) as avg_score')
            ->first();

        $responseTotal = $responseStats->total ?? 0;
        $responseAvgScore = $responseStats->avg_score ?? 0;
        
        // Calculate weighted correct answers
        // MC: actual correct count
        // Responses: count * (avg_score / 100) to convert percentage to count
        $responseCorrect = $responseTotal > 0 ? ($responseTotal * ($responseAvgScore / 100)) : 0;
        
        $totalCorrect = $mcCorrect + round($responseCorrect);

        // Calculate study time (total duration of completed sessions)
        $studyTimeMinutes = QuizSession::where('user_id', $userId)
            ->where('status', 'completed')
            ->whereNotNull('end_time')
            ->get()
            ->sum(function ($session) {
                $start = Carbon::parse($session->start_time);
                $end = Carbon::parse($session->end_time);
                return $start->diffInMinutes($end);
            });

        // Add time spent on quiz responses
        $responseTimeSeconds = QuizResponse::where('user_id', $userId)
            ->where('status', 'reviewed')
            ->sum('time_spent_seconds');
        
        $studyTimeMinutes += round($responseTimeSeconds / 60);

        // Calculate streaks
        $streaks = $this->calculateStreaks($userId);

        return [
            'total_questions' => (int) $totalQuestions,
            'total_answered' => (int) $totalAnswered,
            'total_correct' => (int) $totalCorrect,
            'study_time_minutes' => (int) $studyTimeMinutes,
            'current_streak' => (int) $streaks['current'],
            'longest_streak' => (int) $streaks['longest'],
        ];
    }

    /**
     * Calculate current and longest learning streaks
     */
    private function calculateStreaks(int $userId): array
    {
        // Get unique dates when user completed sessions (ordered by date)
        $sessionDates = QuizSession::where('user_id', $userId)
            ->where('status', 'completed')
            ->selectRaw('DATE(created_at) as session_date')
            ->distinct()
            ->orderBy('session_date', 'desc')
            ->pluck('session_date')
            ->toArray();

        if (empty($sessionDates)) {
            return ['current' => 0, 'longest' => 0];
        }

        $currentStreak = 0;
        $longestStreak = 0;
        $tempStreak = 1;

        // Check if today or yesterday has a session for current streak
        $today = Carbon::today()->toDateString();
        $yesterday = Carbon::yesterday()->toDateString();
        
        if (in_array($today, $sessionDates) || in_array($yesterday, $sessionDates)) {
            $currentStreak = 1;
            $lastDate = Carbon::parse($sessionDates[0]);

            // Count consecutive days
            for ($i = 1; $i < count($sessionDates); $i++) {
                $currentDate = Carbon::parse($sessionDates[$i]);
                $diff = $lastDate->diffInDays($currentDate);

                if ($diff === 1) {
                    $currentStreak++;
                    $lastDate = $currentDate;
                } else {
                    break;
                }
            }
        }

        // Calculate longest streak
        for ($i = 0; $i < count($sessionDates); $i++) {
            if ($i > 0) {
                $currentDate = Carbon::parse($sessionDates[$i]);
                $previousDate = Carbon::parse($sessionDates[$i - 1]);
                $diff = $previousDate->diffInDays($currentDate);

                if ($diff === 1) {
                    $tempStreak++;
                } else {
                    $longestStreak = max($longestStreak, $tempStreak);
                    $tempStreak = 1;
                }
            }
        }
        $longestStreak = max($longestStreak, $tempStreak);

        return [
            'current' => $currentStreak,
            'longest' => $longestStreak,
        ];
    }

    /**
     * Get recent learning activities
     */
    private function getRecentActivities(int $userId, int $limit = 10): array
    {
        $activities = [];

        // Get recent quiz sessions with their questions
        $recentSessions = QuizSession::where('user_id', $userId)
            ->where('status', 'completed')
            ->with('module:id,title')
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();

        foreach ($recentSessions as $session) {
            // Get answers for this session
            $answers = UserAnswer::where('quiz_session_id', $session->id)
                ->with('question:id,type')
                ->get();

            $questionsAnswered = $answers->count();
            $correctAnswers = $answers->where('is_correct', 1)->count();

            // Determine skill from module title if available, otherwise from questions
            $primarySkill = 'reading'; // default
            
            if ($session->module && $session->module->title) {
                $moduleTitle = strtolower($session->module->title);
                if (str_contains($moduleTitle, 'listening')) {
                    $primarySkill = 'listening';
                } elseif (str_contains($moduleTitle, 'speaking')) {
                    $primarySkill = 'speaking';
                } elseif (str_contains($moduleTitle, 'writing')) {
                    $primarySkill = 'writing';
                } elseif (str_contains($moduleTitle, 'reading')) {
                    $primarySkill = 'reading';
                } else {
                    // Fallback to question type detection
                    $skillCounts = $answers->groupBy('question.type');
                    $primarySkill = $skillCounts->sortByDesc(function ($items) {
                        return $items->count();
                    })->keys()->first() ?? 'reading';
                }
            } else {
                // No module, use question type detection
                $skillCounts = $answers->groupBy('question.type');
                $primarySkill = $skillCounts->sortByDesc(function ($items) {
                    return $items->count();
                })->keys()->first() ?? 'reading';
            }

            $activities[] = [
                'skill' => ucfirst($primarySkill),
                'action' => $session->module ? "Completed: {$session->module->title}" : "Completed quiz session",
                'questions_answered' => $questionsAnswered,
                'correct_answers' => $correctAnswers,
                'score' => null, // Multiple choice doesn't have individual scores
                'date' => $session->created_at->toDateString(),
                'time_ago' => $session->created_at->diffForHumans(),
            ];
        }

        // Get recent quiz responses (speaking/writing)
        $recentResponses = QuizResponse::where('user_id', $userId)
            ->where('status', 'reviewed')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        foreach ($recentResponses as $response) {
            $activities[] = [
                'skill' => ucfirst($response->type),
                'action' => "Submitted answer - Score: {$response->score}%",
                'questions_answered' => 1,
                'correct_answers' => 1, // Always 1 for reviewed responses
                'score' => (int) $response->score,
                'date' => $response->created_at->toDateString(),
                'time_ago' => $response->created_at->diffForHumans(),
            ];
        }

        // Sort all activities by date and limit
        usort($activities, function ($a, $b) {
            return strtotime($b['date']) - strtotime($a['date']);
        });

        return array_slice($activities, 0, $limit);
    }
}
