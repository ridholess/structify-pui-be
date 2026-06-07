<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\Module;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QuestionController extends Controller
{
    public function index()
    {
        $questions = Question::with('module')->latest()->paginate(10);
        $modules = Module::all();
        
        return Inertia::render('Admin/Questions/Index', [
            'questions' => $questions,
            'modules' => $modules
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'module_id' => 'required|exists:modules,id',
            'type' => 'required|in:reading,speaking',
            'question' => 'required|string',
            'option_a' => 'nullable|string',
            'option_b' => 'nullable|string',
            'option_c' => 'nullable|string',
            'option_d' => 'nullable|string',
            'correct_answer' => 'nullable|in:A,B,C,D',
            'explanation' => 'nullable|string',
        ]);
        
        Question::create($request->all());
        
        return redirect()->back()->with('success', 'Question created successfully.');
    }

    public function update(Request $request, Question $question)
    {
        $request->validate([
            'module_id' => 'required|exists:modules,id',
            'type' => 'required|in:reading,speaking',
            'question' => 'required|string',
            'option_a' => 'nullable|string',
            'option_b' => 'nullable|string',
            'option_c' => 'nullable|string',
            'option_d' => 'nullable|string',
            'correct_answer' => 'nullable|in:A,B,C,D',
            'explanation' => 'nullable|string',
        ]);
        
        $question->update($request->all());
        
        return redirect()->back()->with('success', 'Question updated successfully.');
    }

    public function destroy(Question $question)
    {
        $question->delete();
        return redirect()->back()->with('success', 'Question deleted successfully.');
    }
}
