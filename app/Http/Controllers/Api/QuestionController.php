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

        // Fetch random questions for the quiz
        $questions = $module->questions()->inRandomOrder()->limit($limit)->get();

        return response()->json([
            'success' => true,
            'message' => 'Questions fetched successfully',
            'data' => $questions
        ]);
    }

    public function bySkill(Request $request, $skill)
    {
        $limit = $request->query('limit', 10);

        $moduleIds = Module::where('title', 'like', $skill . '%')->pluck('id');

        $questions = \App\Models\Question::whereIn('module_id', $moduleIds)
            ->inRandomOrder()
            ->limit($limit)
            ->get();

        return response()->json([
            'success' => true,
            'message' => "Questions for $skill fetched successfully",
            'data' => $questions
        ]);
    }
}
