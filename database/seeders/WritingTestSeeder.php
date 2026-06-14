<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Module;
use App\Models\Question;

class WritingTestSeeder extends Seeder
{
    /**
     * Seed TOEFL writing questions.
     * 
     * TOEFL Writing Section typically includes:
     * - Task 1: Integrated Writing (read + listen, then write comparison)
     * - Task 2: Independent Writing (opinion essay)
     */
    public function run(): void
    {
        $module = Module::firstOrCreate(
            ['title' => 'TOEFL Writing Practice'],
            ['description' => 'Sample TOEFL writing section with integrated and independent tasks.']
        );

        $questions = [
            // INTEGRATED WRITING TASKS
            [
                'task_type' => 'Integrated Writing Task',
                'question' => "You have 20 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well your response presents the points in the lecture and their relationship to the reading passage. Typically, an effective response will be 150 to 225 words.\n\n**Reading Passage (3 minutes):**\n\nThe use of alternative energy sources, such as wind and solar power, has been promoted as a solution to reducing dependence on fossil fuels. Advocates argue that these renewable energy sources offer several advantages.\n\nFirst, alternative energy sources are environmentally friendly. Unlike fossil fuels, which emit greenhouse gases and contribute to climate change, wind and solar power produce clean energy without polluting the atmosphere. This makes them an ideal choice for combating global warming.\n\nSecond, renewable energy sources are inexhaustible. While oil and coal reserves are finite and will eventually run out, the sun and wind provide unlimited energy that can be harnessed indefinitely. This ensures long-term energy security for future generations.\n\nThird, alternative energy can reduce energy costs for consumers. Once the initial infrastructure is built, the ongoing costs of generating wind and solar power are minimal, as the fuel sources—wind and sunlight—are free. Over time, this can lead to lower electricity bills for households and businesses.\n\n**Lecture Summary:**\n\nThe professor challenges the reading passage's claims about alternative energy:\n\nFirst, while renewable energy is cleaner than fossil fuels, the manufacturing of solar panels and wind turbines requires significant energy and produces considerable pollution. The mining of rare earth materials and the disposal of old equipment create environmental problems.\n\nSecond, although wind and sunlight are inexhaustible, they are unreliable. Solar panels don't work at night or during cloudy weather, and wind turbines only operate when there's sufficient wind. This intermittent nature requires backup power from traditional sources, limiting their effectiveness.\n\nThird, the claim about reduced costs ignores the massive initial investment required. Building wind farms and solar installations costs billions of dollars, and these costs are often passed on to consumers through higher taxes or energy prices. The payback period can take decades.\n\n**Question:**\nSummarize the points made in the lecture, being sure to explain how they cast doubt on the specific points made in the reading passage.",
                'explanation' => 'This is an integrated writing task. Students should identify the three main points from the lecture and explain how each one contradicts or challenges the corresponding point in the reading passage.',
            ],
            [
                'task_type' => 'Integrated Writing Task',
                'question' => "You have 20 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well your response presents the points in the lecture and their relationship to the reading passage. Typically, an effective response will be 150 to 225 words.\n\n**Reading Passage (3 minutes):**\n\nThe concept of a four-day workweek has gained popularity among businesses worldwide. Proponents suggest that reducing the standard five-day workweek to four days offers multiple benefits.\n\nFirst, a four-day workweek increases employee productivity. When workers have an extra day off, they return to work more refreshed and motivated, allowing them to accomplish more in less time. Studies have shown that well-rested employees make fewer mistakes and produce higher-quality work.\n\nSecond, it improves employee satisfaction and retention. Workers value the additional time to spend with family, pursue hobbies, or handle personal matters. This improved work-life balance leads to happier employees who are less likely to leave the company, reducing turnover costs.\n\nThird, a shorter workweek benefits the environment. With one less day of commuting each week, there is a significant reduction in carbon emissions from vehicles. Additionally, office buildings use less electricity and resources when closed an extra day, contributing to sustainability efforts.\n\n**Lecture Summary:**\n\nThe professor questions whether the four-day workweek is truly beneficial:\n\nFirst, while the idea of increased productivity sounds appealing, many companies that implemented the four-day workweek found that employees were simply cramming five days of work into four. This led to longer work hours, increased stress, and actually reduced the quality of work rather than improving it.\n\nSecond, the improved employee satisfaction is not universal. Many industries, such as healthcare, retail, and customer service, cannot easily adopt a four-day schedule without disrupting operations. Some employees ended up working irregular shifts or being forced to take unpaid days off, which actually decreased their job satisfaction.\n\nThird, the environmental benefits are overstated. While commuting decreases, many employees use their extra day off to travel for leisure, which can actually increase carbon emissions. Furthermore, some businesses found they needed to extend hours on the remaining four days, requiring more heating, cooling, and lighting, which offset any environmental gains.\n\n**Question:**\nSummarize the points made in the lecture, being sure to explain how they challenge the specific arguments made in the reading passage.",
                'explanation' => 'Students must present the lecture counterarguments to each of the reading passage three main points about the four-day workweek.',
            ],

            // INDEPENDENT WRITING TASKS
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"It is better for children to grow up in the countryside than in a large city.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'This is an independent writing task. Students should clearly state their position (agree or disagree), provide 2-3 well-developed reasons with specific examples, and write a cohesive essay of at least 300 words.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"The ability to work with a group of people is more important than having great personal skills.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'Students should take a clear position and support it with specific examples from personal experience, observations, or knowledge. Strong responses include clear organization with introduction, body paragraphs, and conclusion.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"Technology has made the world a better place to live.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'This open-ended topic allows students to explore various aspects of technology impact on society. Strong responses include specific examples and demonstrate critical thinking.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nSome people believe that university students should be required to attend classes. Others believe that going to classes should be optional for students. Which point of view do you agree with? Use specific reasons and details to explain your answer.",
                'explanation' => 'Students should choose one position and defend it with well-developed arguments. Effective responses acknowledge complexity while maintaining a clear stance.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"It is more important for students to study history and literature than it is for them to study science and mathematics.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'This question requires students to compare the value of different academic subjects. Strong responses show nuanced thinking and provide concrete examples.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"The best way to travel is in a group led by a tour guide.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'Students can draw from personal travel experiences or observations. Effective responses compare guided tours with independent travel and support the chosen position.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nSome people prefer to live in a small town. Others prefer to live in a big city. Which place would you prefer to live in? Use specific reasons and details to support your answer.",
                'explanation' => 'This is a preference question that allows students to discuss lifestyle choices. Strong responses provide specific advantages of the chosen location.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"Face-to-face communication is better than other types of communication, such as letters, email, or telephone calls.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'Students should evaluate different forms of communication and defend their position with relevant examples from modern life.',
            ],
            [
                'task_type' => 'Independent Writing Task',
                'question' => "You have 30 minutes to plan and write your response. Your response will be judged on the basis of the quality of your writing and on how well you develop and support your ideas. Typically, an effective response will contain a minimum of 300 words.\n\n**Question:**\nDo you agree or disagree with the following statement?\n\n\"Young people today have no influence on the important decisions that determine the future of society as a whole.\"\n\nUse specific reasons and examples to support your answer.",
                'explanation' => 'This question explores youth participation in society. Strong responses might discuss social movements, technology, politics, or cultural change led by young people.',
            ],
        ];

        foreach ($questions as $index => $q) {
            Question::create([
                'module_id' => $module->id,
                'type' => 'writing',
                'question' => "**{$q['task_type']}**\n\n{$q['question']}",
                'option_a' => null,
                'option_b' => null,
                'option_c' => null,
                'option_d' => null,
                'correct_answer' => null,
                'explanation' => $q['explanation'],
            ]);
        }

        $this->command->info('Seeded '.count($questions).' TOEFL writing questions (2 integrated, 9 independent tasks).');
    }
}
