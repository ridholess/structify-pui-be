<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;
use App\Models\Module;
use App\Models\ListeningAudio;
use App\Models\Question;

class ListeningTestSeeder extends Seeder
{
    /**
     * Import the sample TOEFL listening test from /listening-question.
     *
     * Layout of the source data:
     * - Part A (Q1-3): short conversations, one clip each.
     * - Part B (Q4-7): one conversation, per-question clips.
     * - Part C (Q8-10): one talk, per-question clips.
     * Each part also has a direction clip stored on the section (ListeningAudio).
     */
    public function run(): void
    {
        $source = base_path('listening-question');
        $jsonPath = $source.DIRECTORY_SEPARATOR.'toefl_data.json';

        if (! is_file($jsonPath)) {
            $this->command->error("toefl_data.json not found at {$jsonPath}");
            return;
        }

        $questions = json_decode(file_get_contents($jsonPath), true);

        // Copy every .wav into the public disk so it can be served + reached by the app.
        $storedDir = 'audio/listening';
        foreach (glob($source.DIRECTORY_SEPARATOR.'*.wav') as $file) {
            $name = basename($file);
            Storage::disk('public')->put($storedDir.'/'.$name, file_get_contents($file));
        }

        $module = Module::firstOrCreate(
            ['title' => 'TOEFL Listening Practice'],
            ['description' => 'Sample TOEFL listening section (Parts A, B, and C).']
        );

        // Create one section per part, each holding its direction clip.
        $sections = [];
        foreach (['A', 'B', 'C'] as $part) {
            $sections[$part] = ListeningAudio::create([
                'module_id' => $module->id,
                'title' => "Part {$part}",
                'audio_path' => "{$storedDir}/part-{$part}_direction.wav",
            ]);
        }

        foreach ($questions as $q) {
            $number = (int) $q['question_number'];
            [$part, $clipIndex] = $this->locate($number);

            Question::create([
                'module_id' => $module->id,
                'audio_id' => $sections[$part]->id,
                'type' => 'listening',
                'audio_path' => "{$storedDir}/part-{$part}_question{$clipIndex}.wav",
                'question' => $q['transcript'],
                'option_a' => $q['options']['A'] ?? null,
                'option_b' => $q['options']['B'] ?? null,
                'option_c' => $q['options']['C'] ?? null,
                'option_d' => $q['options']['D'] ?? null,
                'correct_answer' => $q['correct_answer'] ?? null,
            ]);
        }

        $this->command->info('Imported '.count($questions).' listening questions across '.count($sections).' parts.');
    }

    /**
     * Map a global question number to its part and the clip index within that part.
     *
     * @return array{0:string,1:int} [part, clipIndex]
     */
    private function locate(int $number): array
    {
        return match (true) {
            $number <= 3 => ['A', $number],        // Q1-3 -> part-A_question1..3
            $number <= 7 => ['B', $number - 3],    // Q4-7 -> part-B_question1..4
            default => ['C', $number - 7],         // Q8-10 -> part-C_question1..3
        };
    }
}
