# Fix: Activity Showing 0/0 Completed

## Problem

The statistics activity tab was showing `0/0 completed` for all quiz sessions because individual question answers were not being stored in the `user_answers` table.

**Root Cause:**
- Quiz sessions were being created with only the total score
- Individual question answers were not being sent from Flutter app
- Backend wasn't storing answer details in `user_answers` table

**Database State:**
```
Quiz Sessions: 19  ✓ (stored)
User Answers: 0    ✗ (missing!)
```

---

## Solution

Updated both frontend and backend to track and store individual question answers.

### Backend Changes

**File:** `app/Http/Controllers/Api/QuizSessionController.php`

**What Changed:**
1. Added validation for optional `answers` array in request
2. Loop through answers and create `UserAnswer` records
3. Maintains backward compatibility (answers are optional)

**New Request Format:**
```json
{
  "module_id": 1,
  "score": 8,
  "answers": [
    {
      "question_id": 123,
      "user_answer": "A",
      "is_correct": true
    },
    {
      "question_id": 124,
      "user_answer": "C",
      "is_correct": false
    }
  ]
}
```

**Code Added:**
```php
// Store individual answers if provided
if ($request->has('answers') && is_array($request->answers)) {
    foreach ($request->answers as $answer) {
        \App\Models\UserAnswer::create([
            'quiz_session_id' => $quizSession->id,
            'question_id' => $answer['question_id'],
            'user_answer' => $answer['user_answer'],
            'is_correct' => $answer['is_correct'],
        ]);
    }
}
```

---

### Frontend Changes

**File:** `lib/modules/quiz/quiz_controller.dart`

**What Changed:**

1. **Added user answers tracking:**
```dart
// Track individual answers for submission
final userAnswers = <Map<String, dynamic>>[].obs;
```

2. **Updated submitAnswer() to store answer details:**
```dart
// Store individual answer
userAnswers.add({
  'question_id': currentQuestion['id'],
  'user_answer': answer,
  'is_correct': isCorrect,
});
```

3. **Updated submitScore() to send answers array:**
```dart
await _apiService.post(
  '/quiz-sessions',
  data: {
    'module_id': moduleId,
    'score': score.value,
    'answers': userAnswers.toList(), // Now includes individual answers
  },
);
```

---

## Impact

### Before Fix:
```json
// Statistics Activity Response
{
  "activities": [
    {
      "skill": "Reading",
      "action": "Completed: Reading Practice",
      "questions_answered": 0,  ❌
      "correct_answers": 0,      ❌
      "date": "2026-06-12",
      "time_ago": "2 hours ago"
    }
  ]
}
```

### After Fix:
```json
// Statistics Activity Response
{
  "activities": [
    {
      "skill": "Reading",
      "action": "Completed: Reading Practice",
      "questions_answered": 10, ✅
      "correct_answers": 8,      ✅
      "date": "2026-06-12",
      "time_ago": "2 hours ago"
    }
  ]
}
```

---

## Testing

### 1. Test New Quiz Submission

**Steps:**
1. Complete a quiz in the Flutter app
2. Check database for `user_answers` records
3. View statistics activity tab

**Expected Result:**
- `user_answers` table has 10 new records (one per question)
- Activity shows correct `questions_answered` and `correct_answers`
- Skill statistics update with accurate percentages

**Verify in Database:**
```sql
-- Check if answers were stored
SELECT * FROM user_answers WHERE quiz_session_id = [LATEST_SESSION_ID];

-- Should return 10 rows (or however many questions in the quiz)
```

### 2. Test Statistics API

```bash
curl -X GET http://localhost:8000/api/statistics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected:**
- `activities` array shows non-zero values for `questions_answered`
- `skills` array shows accurate `answered` and `percentage` values

### 3. Test Backward Compatibility

**Old Request (without answers):**
```json
{
  "module_id": 1,
  "score": 8
}
```

**Expected:** Still works! Session is created, but activities will show 0/0 (as before).

---

## Migration for Existing Data

For existing quiz sessions without answer details, you have two options:

### Option 1: Ignore Old Sessions
Old sessions will show `0/0` in activities. New sessions will show correctly.

### Option 2: Backfill with Estimated Data
Create a seeder to generate approximate answer data:

```php
// database/seeders/BackfillUserAnswersSeeder.php

foreach (QuizSession::whereDoesntHave('answers')->get() as $session) {
    $module = $session->module;
    $questions = Question::where('module_id', $module->id)
        ->inRandomOrder()
        ->limit(10)
        ->get();
    
    $correctCount = $session->score;
    $totalCount = $questions->count();
    
    foreach ($questions as $index => $question) {
        UserAnswer::create([
            'quiz_session_id' => $session->id,
            'question_id' => $question->id,
            'user_answer' => 'A', // placeholder
            'is_correct' => $index < $correctCount, // first N are correct
        ]);
    }
}
```

**Note:** This creates estimated data, not actual user answers.

---

## Summary

✅ **Backend:** Now accepts and stores individual question answers
✅ **Frontend:** Now tracks and sends answer details with score
✅ **Statistics:** Activities now show accurate questions answered/correct
✅ **Backward Compatible:** Old requests (without answers) still work
✅ **No Breaking Changes:** Existing functionality maintained

The activity tracking is now fully functional! 🎉
