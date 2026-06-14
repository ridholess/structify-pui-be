# TOEFL Writing Test Seeder

## Overview
The `WritingTestSeeder.php` creates a complete TOEFL Writing module with authentic practice questions.

## What Was Created

### Module
- **Title**: TOEFL Writing Practice
- **Description**: Sample TOEFL writing section with integrated and independent tasks

### Questions Seeded
**Total: 11 questions**

#### 1. Integrated Writing Tasks (2 questions)
These tasks require students to read a passage, review a lecture summary, and write a response comparing the two (150-225 words, 20 minutes).

**Question 1**: Alternative Energy Sources
- Reading passage discusses benefits of renewable energy (environment, inexhaustibility, cost reduction)
- Lecture challenges each point with counterarguments
- Students must summarize how the lecture casts doubt on the reading

**Question 2**: Four-Day Workweek
- Reading passage presents benefits of reduced workweek (productivity, satisfaction, environment)
- Lecture questions the validity of each benefit
- Students must explain how the lecture challenges the reading's arguments

#### 2. Independent Writing Tasks (9 questions)
These are opinion essays where students take a position and support it with reasons and examples (300+ words, 30 minutes).

Topics include:
1. Growing up in countryside vs. large city
2. Group work skills vs. personal skills
3. Technology's impact on the world
4. Mandatory vs. optional university class attendance
5. History/literature vs. science/mathematics in education
6. Group tours vs. independent travel
7. Small town vs. big city living
8. Face-to-face vs. digital communication
9. Youth influence on society's future

## Database Structure
The questions are stored in the `questions` table with:
- `type`: 'writing'
- `option_a`, `option_b`, `option_c`, `option_d`: NULL (no multiple choice for writing)
- `correct_answer`: NULL (subjective assessment)
- `question`: Full prompt including instructions and reading passages (for integrated tasks)
- `explanation`: Guidance on what constitutes a good response

## Running the Seeder

```bash
# Run only the writing seeder
php artisan db:seed --class=WritingTestSeeder

# Or run all seeders (includes ListeningTestSeeder and WritingTestSeeder)
php artisan db:seed
```

## Student Submissions
When students complete writing tasks:
- Responses are stored in `quiz_responses` table
- `type`: 'writing'
- `answer_text`: The essay text submitted by the student
- `status`: 'pending' (admin needs to review)
- Admins can access submissions via `/admin/responses`
- Admins assign scores and feedback

## Mobile App Integration
The Flutter app displays writing questions and provides a text input interface:
- Students see the full prompt with instructions
- For integrated tasks, reading passage and lecture summary are included
- Students type their essay response
- Submit button sends the text to the backend
- Questions appear in the TOEFL Writing Practice module

## Migration Status
✅ **No new migrations needed**

The existing database structure already supports writing questions:
- `questions` table allows NULL for options/correct_answer (created in migration `2026_06_07_145237_create_questions_table.php`)
- `quiz_responses` table handles writing submissions (created in migration `2026_06_10_000000_create_quiz_responses_table.php`)

## Viewing in Admin Panel
1. Navigate to **Question Bank** (sidebar)
2. Filter by:
   - **Module**: TOEFL Writing Practice
   - **Type**: Writing
3. View all 11 writing prompts
4. Edit or add new writing questions as needed

## API Endpoints
- `GET /api/modules/{id}/questions` - Fetch writing questions for a module
- `POST /api/responses` - Submit student essay (JSON: `{question_id, type: 'writing', answer_text}`)
- `GET /admin/responses?type=writing&status=pending` - Admin view pending essays
- `PUT /admin/responses/{id}` - Admin grades and provides feedback
