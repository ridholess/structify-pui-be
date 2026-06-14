<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Module;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function index(Request $request, Module $module)
    {
        // Allow the app to request a specific number of questions (default 10)
        $limit = $request->query('limit', 10);

        // Fetch random questions for the quiz (with audio for listening items)
        $questions = $module->questions()->with('audio')->inRandomOrder()->limit($limit)->get();

        return response()->json([
            'success' => true,
            'message' => 'Questions fetched successfully',
            'data' => $questions
        ]);
    }

    public function bySkill(Request $request, $skill)
    {
        $limit = $request->query('limit', 10);
        $skill = strtolower($skill);

        $query = \App\Models\Question::with(['module', 'audio'])
            ->where('type', $skill);

        // Keep listening questions grouped by their shared audio clip;
        // shuffle the other skills for variety.
        if ($skill === 'listening') {
            $query->orderBy('audio_id')->orderBy('id');
        } else {
            $query->inRandomOrder();
        }

        $questions = $query->limit($limit)->get();

        return response()->json([
            'success' => true,
            'message' => "Questions for $skill fetched successfully",
            'data' => $questions
        ]);
    }
}
