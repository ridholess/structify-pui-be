<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Question;
use App\Models\Module;
use App\Models\ListeningAudio;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class QuestionController extends Controller
{
    public function index(Request $request)
    {
        $filters = [
            'search' => $request->query('search', ''),
            'type' => $request->query('type', ''),
            'module_id' => $request->query('module_id', ''),
        ];

        $questions = Question::with(['module', 'audio'])
            ->when($filters['search'], fn ($q, $search) => $q->where('question', 'like', "%{$search}%"))
            ->when($filters['type'], fn ($q, $type) => $q->where('type', $type))
            ->when($filters['module_id'], fn ($q, $moduleId) => $q->where('module_id', $moduleId))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        $modules = Module::all();
        $audios = ListeningAudio::all();

        return Inertia::render('Admin/Questions/Index', [
            'questions' => $questions,
            'modules' => $modules,
            'audios' => $audios,
            'filters' => $filters,
        ]);
    }

    public function store(Request $request)
    {
        Question::create($this->buildQuestionData($request));

        return redirect()->back()->with('success', 'Question created successfully.');
    }

    public function update(Request $request, Question $question)
    {
        $question->update($this->buildQuestionData($request, $question));

        return redirect()->back()->with('success', 'Question updated successfully.');
    }

    /**
     * Validate a question payload based on its type and return the data to save.
     *
     * - reading / listening : multiple choice -> options A-D and a correct answer required.
     * - speaking / writing  : open-ended -> options/correct answer are stripped.
     * - listening           : belongs to a section (audio_id) and may carry its own
     *                         audio clip (kept on edit unless a new file is uploaded).
     */
    private function buildQuestionData(Request $request, ?Question $existing = null): array
    {
        $type = $request->input('type');
        $isMultipleChoice = in_array($type, ['reading', 'listening'], true);
        $isListening = $type === 'listening';

        $rules = [
            'module_id' => 'required|exists:modules,id',
            'type' => 'required|in:reading,writing,listening,speaking',
            'question' => 'required|string',
            'explanation' => 'nullable|string',
        ];

        if ($isMultipleChoice) {
            $rules['option_a'] = 'required|string';
            $rules['option_b'] = 'required|string';
            $rules['option_c'] = 'required|string';
            $rules['option_d'] = 'required|string';
            $rules['correct_answer'] = 'required|in:A,B,C,D';
        } else {
            $rules['option_a'] = 'nullable|string';
            $rules['option_b'] = 'nullable|string';
            $rules['option_c'] = 'nullable|string';
            $rules['option_d'] = 'nullable|string';
            $rules['correct_answer'] = 'nullable|in:A,B,C,D';
        }

        // A listening question must belong to a section; its own clip is optional.
        $rules['audio_id'] = $isListening ? 'required|exists:listening_audios,id' : 'nullable';
        $rules['audio'] = $isListening
            ? 'nullable|file|mimes:mp3,wav,m4a,aac,ogg,mpga|max:10240'
            : 'nullable|file';

        $validated = $request->validate($rules);
        unset($validated['audio']); // not a database column

        // Open-ended types must not carry leftover multiple-choice data.
        if (! $isMultipleChoice) {
            $validated['option_a'] = null;
            $validated['option_b'] = null;
            $validated['option_c'] = null;
            $validated['option_d'] = null;
            $validated['correct_answer'] = null;
        }

        if ($isListening) {
            if ($request->hasFile('audio')) {
                if ($existing && $existing->audio_path) {
                    Storage::disk('public')->delete($existing->audio_path);
                }
                $validated['audio_path'] = $request->file('audio')->store('audio/listening', 'public');
            }
            // No new file: leave audio_path untouched so the existing clip is kept.
        } else {
            // Non-listening questions keep no audio link or clip.
            if ($existing && $existing->audio_path) {
                Storage::disk('public')->delete($existing->audio_path);
            }
            $validated['audio_id'] = null;
            $validated['audio_path'] = null;
        }

        return $validated;
    }

    public function destroy(Question $question)
    {
        $question->delete();
        return redirect()->back()->with('success', 'Question deleted successfully.');
    }
}
