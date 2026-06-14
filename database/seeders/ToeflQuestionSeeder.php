<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Module;
use App\Models\Question;

class ToeflQuestionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // === 1. Create a Sample Module ===
        $module = Module::create([
            'title' => 'TOEFL Practice Test 1',
            'description' => 'A complete practice test covering Listening, Reading, and Structure.',
        ]);

        // === 2. Add Reading Questions ===
        Question::create([
            'module_id' => $module->id,
            'type' => 'reading',
            'question' => "The history of the world is largely a history of human migration. From the earliest human movements out of Africa to the modern day, people have constantly relocated in search of better resources, safety, or climate.\n\nWhat is the main topic of the passage?",
            'option_a' => 'The climate changes in Africa',
            'option_b' => 'Human migration throughout history',
            'option_c' => 'Modern day resources',
            'option_d' => 'The earliest human movements',
            'correct_answer' => 'B',
            'explanation' => 'The passage states that "The history of the world is largely a history of human migration."',
        ]);

        Question::create([
            'module_id' => $module->id,
            'type' => 'reading',
            'question' => "Photosynthesis is a process used by plants and other organisms to convert light energy into chemical energy that, through cellular respiration, can later be released to fuel the organism's activities.\n\nAccording to the passage, what does photosynthesis convert light energy into?",
            'option_a' => 'Cellular respiration',
            'option_b' => 'Plant activities',
            'option_c' => 'Chemical energy',
            'option_d' => 'Light energy',
            'correct_answer' => 'C',
            'explanation' => 'The text explicitly says it converts light energy into chemical energy.',
        ]);

        // === 3. Add Listening Questions ===
        Question::create([
            'module_id' => $module->id,
            'type' => 'listening',
            'question' => "What are the speakers mainly discussing? (Audio: A new university policy)",
            'option_a' => 'A new university policy',
            'option_b' => 'Their upcoming exams',
            'option_c' => 'A recent sports event',
            'option_d' => 'Housing arrangements',
            'correct_answer' => 'A',
            'explanation' => 'In the audio, the speakers clearly debate the new parking policy on campus.',
        ]);

        // === 4. Add Structure Questions ===
        Question::create([
            'module_id' => $module->id,
            'type' => 'structure',
            'question' => 'Despite the heavy rain, the football match ______ cancelled.',
            'option_a' => 'was not',
            'option_b' => 'did not',
            'option_c' => 'has not',
            'option_d' => 'had not',
            'correct_answer' => 'A',
            'explanation' => 'The passive voice "was not cancelled" is grammatically correct here.',
        ]);
        // === 5. Add Writing Questions ===
        Question::create([
            'module_id' => $module->id,
            'type' => 'writing',
            'question' => "Do you agree or disagree with the following statement? \n\nIt is better to work in a team than to work alone. \n\nUse specific reasons and examples to support your answer.",
            'option_a' => null,
            'option_b' => null,
            'option_c' => null,
            'option_d' => null,
            'correct_answer' => null,
            'explanation' => 'A good response should have a clear thesis, distinct paragraphs for different points, and use specific examples.',
        ]);

        Question::create([
            'module_id' => $module->id,
            'type' => 'writing',
            'question' => "Some people prefer to spend their free time outdoors. Others prefer to spend their free time indoors. \n\nWhich do you prefer and why? \n\nUse specific reasons and details to support your choice.",
            'option_a' => null,
            'option_b' => null,
            'option_c' => null,
            'option_d' => null,
            'correct_answer' => null,
            'explanation' => 'Ensure you state your preference clearly and back it up with solid logical arguments.',
        ]);
        
        $this->command->info("Loaded a module and " . Question::count() . " questions successfully!");
    }
}
