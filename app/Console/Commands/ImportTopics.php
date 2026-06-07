<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Module;
use App\Models\Question;

class ImportTopics extends Command
{
    protected $signature = 'import:topics';
    protected $description = 'Import reading and speaking topics from JSON and CSV files';

    public function handle()
    {
        $this->info('Starting import...');
        
        $this->importSpeaking();
        $this->importReading();

        $this->info('Import completed successfully!');
    }

    private function importSpeaking()
    {
        $csvPath = 'C:\Users\faiza\Documents\jioki_ridgho\backend-laravel\speaking_topics.csv';
        if (!file_exists($csvPath)) {
            $this->error("Speaking CSV not found at $csvPath");
            return;
        }

        $module = Module::firstOrCreate([
            'title' => 'Speaking Topics'
        ], [
            'description' => 'A collection of speaking topics and prompts.'
        ]);

        $file = fopen($csvPath, 'r');
        // skip header
        fgetcsv($file);

        $count = 0;
        while (($row = fgetcsv($file)) !== false) {
            if (isset($row[0]) && trim($row[0]) !== '') {
                Question::create([
                    'module_id' => $module->id,
                    'type' => 'speaking',
                    'question' => mb_convert_encoding(trim($row[0]), 'UTF-8', 'UTF-8, ISO-8859-1, Windows-1252'),
                ]);
                $count++;
            }
        }
        fclose($file);
        $this->info("Imported $count speaking topics.");
    }

    private function importReading()
    {
        $jsonPath = 'C:\Users\faiza\Documents\jioki_ridgho\backend-laravel\reading_topics.json';
        if (!file_exists($jsonPath)) {
            $this->error("Reading JSON not found at $jsonPath");
            return;
        }

        $data = json_decode(file_get_contents($jsonPath), true);
        if (!$data || !isset($data['gapped_text'])) {
            $this->error("Invalid JSON format");
            return;
        }

        $gapped_texts = $data['gapped_text'];
        $solutions = $data['solution'];
        $distractors = $data['distractors'];
        $grammar_topics = $data['grammar_topic'];

        // To save time and avoid overwhelming the DB, we will process max 500 items.
        // Feel free to remove the limit to import all 27k items.
        $limit = 500; 
        $count = 0;

        foreach ($gapped_texts as $key => $text) {
            if ($count >= $limit) break;

            $topic = $grammar_topics[$key] ?? 'General Reading';
            $module = Module::firstOrCreate(
                ['title' => 'Reading: ' . ucfirst($topic)],
                ['description' => 'Reading exercises for ' . $topic]
            );

            // Options logic
            $correct = $solutions[$key];
            $incorrect = $distractors[$key] ?? [];
            
            // prepare 4 options, pad with empty if not enough
            $options = array_merge([$correct], $incorrect);
            while (count($options) < 4) {
                $options[] = 'N/A';
            }
            // Shuffle and find correct answer letter
            shuffle($options);
            $correctIndex = array_search($correct, $options);
            $answerLetters = ['A', 'B', 'C', 'D'];

            Question::create([
                'module_id' => $module->id,
                'type' => 'reading',
                'question' => $text,
                'option_a' => $options[0] ?? null,
                'option_b' => $options[1] ?? null,
                'option_c' => $options[2] ?? null,
                'option_d' => $options[3] ?? null,
                'correct_answer' => $answerLetters[$correctIndex] ?? 'A',
            ]);

            $count++;
        }
        $this->info("Imported $count reading topics (limited to 500 for development).");
    }
}
