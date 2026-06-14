<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Module;
use App\Models\Question;

class ReadingTestSeeder extends Seeder
{
    /**
     * Import TOEFL reading questions from /reading-question/question_bank_300.json.
     *
     * The source format is:
     *   { "story": "...", "question": "...", "options": ["A","B","C","D"], "answer": "..." }
     *
     * The passage (story) and the question are combined into a single question
     * field. The options array maps to option_a..option_d, and the correct_answer
     * letter is derived by matching the "answer" text to an option.
     */
    public function run(): void
    {
        $jsonPath = base_path('reading-question'.DIRECTORY_SEPARATOR.'question_bank_300.json');

        if (! is_file($jsonPath)) {
            $this->command->error("question_bank_300.json not found at {$jsonPath}");
            return;
        }

        $items = json_decode(file_get_contents($jsonPath), true);

        if (! is_array($items)) {
            $this->command->error('Could not parse question_bank_300.json');
            return;
        }

        $module = Module::firstOrCreate(
            ['title' => 'TOEFL Reading Practice'],
            ['description' => 'TOEFL reading comprehension questions with passages.']
        );

        $letters = ['A', 'B', 'C', 'D'];
        $imported = 0;
        $skipped = 0;

        foreach ($items as $item) {
            $story = trim($item['story'] ?? '');
            $questionText = trim($item['question'] ?? '');
            $options = $item['options'] ?? [];
            $answer = trim((string) ($item['answer'] ?? ''));

            // Need a question and at least the options to build a valid item.
            if ($questionText === '' || count($options) < 4) {
                $skipped++;
                continue;
            }

            // Combine the passage and the question into one prompt.
            $combined = $story !== ''
                ? $story."\n\n".$questionText
                : $questionText;

            // Determine the correct answer letter by matching the answer text.
            $correctLetter = null;
            foreach ($options as $i => $opt) {
                if ($i > 3) {
                    break;
                }
                if (trim((string) $opt) === $answer) {
                    $correctLetter = $letters[$i];
                    break;
                }
            }

            Question::create([
                'module_id' => $module->id,
                'type' => 'reading',
                'question' => $combined,
                'option_a' => $options[0] ?? null,
                'option_b' => $options[1] ?? null,
                'option_c' => $options[2] ?? null,
                'option_d' => $options[3] ?? null,
                'correct_answer' => $correctLetter,
            ]);

            $imported++;
        }

        $this->command->info("Imported {$imported} reading questions.".($skipped ? " Skipped {$skipped}." : ''));
    }
}
