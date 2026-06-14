# Statistics API Testing Guide

## Quick Start

This guide helps you test the newly implemented statistics endpoint.

---

## Prerequisites

1. Laravel server running: `php artisan serve`
2. Database populated with sample data
3. Valid user account with some quiz activity

---

## Test Scenarios

### 1. Basic Statistics Retrieval

**Test:** Get statistics for authenticated user

```bash
# Login first to get token
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "password"
  }'

# Save the token from response, then:
curl -X GET http://localhost:8000/api/statistics \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Accept: application/json"
```

**Expected Response:**
- Status: 200 OK
- JSON with `skills`, `overall`, and `activities` arrays
- Real data based on user's quiz history

---

### 2. New User (No Activity)

**Test:** Statistics for user with no quiz sessions

**Expected Response:**
```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "skills": [
      {
        "skill": "Listening",
        "answered": 0,
        "total": 539,
        "percentage": 0
      },
      ...
    ],
    "overall": {
      "total_questions": 1124,
      "total_answered": 0,
      "total_correct": 0,
      "study_time_minutes": 0,
      "current_streak": 0,
      "longest_streak": 0
    },
    "activities": []
  }
}
```

---

### 3. Active User with History

**Test:** Statistics for user with multiple sessions

**Setup:**
1. Complete several quiz sessions
2. Answer questions from different skills
3. Submit some speaking/writing responses

**Expected Response:**
- `answered > 0` for each skill practiced
- `percentage` reflects accuracy
- `current_streak > 0` if active recently
- `activities` array populated with recent sessions

---

### 4. Streak Calculation

**Test:** Verify streak counting works correctly

**Setup:**
```php
// Create sessions on consecutive days
php artisan tinker

$user = User::find(1);
$module = Module::first();

// Yesterday
QuizSession::create([
    'user_id' => $user->id,
    'module_id' => $module->id,
    'score' => 80,
    'start_time' => now()->subDay(),
    'end_time' => now()->subDay()->addMinutes(15),
    'status' => 'completed',
    'created_at' => now()->subDay(),
]);

// Today
QuizSession::create([
    'user_id' => $user->id,
    'module_id' => $module->id,
    'score' => 85,
    'start_time' => now(),
    'end_time' => now()->addMinutes(15),
    'status' => 'completed',
]);
```

**Expected:** `current_streak: 2`

---

### 5. Study Time Calculation

**Test:** Verify study time is calculated correctly

**Setup:**
```php
// Create session with 30-minute duration
QuizSession::create([
    'user_id' => 1,
    'module_id' => 1,
    'score' => 90,
    'start_time' => now()->subMinutes(30),
    'end_time' => now(),
    'status' => 'completed',
]);
```

**Expected:** `study_time_minutes` increases by 30

---

### 6. Skill-Specific Progress

**Test:** Verify skill statistics are accurate

**Setup:**
1. Answer 10 listening questions (8 correct)
2. Answer 5 reading questions (4 correct)

**Expected:**
```json
{
  "skill": "Listening",
  "answered": 10,
  "total": 539,
  "percentage": 80
},
{
  "skill": "Reading",
  "answered": 5,
  "total": 489,
  "percentage": 80
}
```

---

## Seeder for Testing

Create a seeder to populate test data:

```php
// database/seeders/StatisticsTestSeeder.php

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Module;
use App\Models\Question;
use App\Models\QuizSession;
use App\Models\UserAnswer;
use Carbon\Carbon;

class StatisticsTestSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::factory()->create([
            'name' => 'Test Student',
            'email' => 'test@example.com',
            'password' => bcrypt('password'),
        ]);

        $module = Module::first() ?? Module::factory()->create();

        // Create questions if none exist
        if (Question::count() === 0) {
            // Listening questions
            Question::factory()->count(50)->create([
                'module_id' => $module->id,
                'type' => 'listening',
            ]);

            // Reading questions
            Question::factory()->count(50)->create([
                'module_id' => $module->id,
                'type' => 'reading',
            ]);

            // Speaking questions
            Question::factory()->count(10)->create([
                'module_id' => $module->id,
                'type' => 'speaking',
            ]);

            // Writing questions
            Question::factory()->count(10)->create([
                'module_id' => $module->id,
                'type' => 'writing',
            ]);
        }

        // Create quiz sessions over past 7 days
        for ($i = 6; $i >= 0; $i--) {
            $sessionDate = Carbon::now()->subDays($i);
            
            $session = QuizSession::create([
                'user_id' => $user->id,
                'module_id' => $module->id,
                'score' => rand(60, 100),
                'start_time' => $sessionDate,
                'end_time' => $sessionDate->copy()->addMinutes(rand(10, 30)),
                'status' => 'completed',
                'created_at' => $sessionDate,
                'updated_at' => $sessionDate,
            ]);

            // Create user answers for this session
            $questions = Question::where('type', 'reading')
                ->inRandomOrder()
                ->limit(10)
                ->get();

            foreach ($questions as $question) {
                UserAnswer::create([
                    'quiz_session_id' => $session->id,
                    'question_id' => $question->id,
                    'user_answer' => 'A',
                    'is_correct' => rand(0, 10) > 2, // 80% correct rate
                ]);
            }
        }

        echo "✓ Test user created: test@example.com / password\n";
        echo "✓ " . QuizSession::count() . " quiz sessions created\n";
        echo "✓ " . UserAnswer::count() . " user answers created\n";
        echo "\nYou can now test the statistics API!\n";
    }
}
```

**Run the seeder:**
```bash
php artisan db:seed --class=StatisticsTestSeeder
```

---

## Postman Collection

Import this collection for easier testing:

```json
{
  "info": {
    "name": "Structify Statistics API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"password\"\n}"
        },
        "url": {
          "raw": "http://localhost:8000/api/login",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8000",
          "path": ["api", "login"]
        }
      }
    },
    {
      "name": "Get Statistics",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}"
          },
          {
            "key": "Accept",
            "value": "application/json"
          }
        ],
        "url": {
          "raw": "http://localhost:8000/api/statistics",
          "protocol": "http",
          "host": ["localhost"],
          "port": "8000",
          "path": ["api", "statistics"]
        }
      }
    }
  ]
}
```

---

## Common Issues & Solutions

### Issue 1: Empty Statistics

**Problem:** All values are zero even though user has activity

**Solutions:**
1. Check if `status = 'completed'` on quiz sessions
2. Verify `user_answers` table has records linked to sessions
3. Ensure questions have correct `type` field set

### Issue 2: Incorrect Percentages

**Problem:** Percentage doesn't match expected accuracy

**Solutions:**
1. Verify `is_correct` field in `user_answers` is set properly
2. Check if duplicate questions are being counted
3. Review the percentage calculation logic

### Issue 3: Streak Always Zero

**Problem:** Current streak is 0 even with recent activity

**Solutions:**
1. Check `created_at` timestamps on quiz sessions
2. Ensure sessions are within past 2 days
3. Verify sessions are marked as `completed`

### Issue 4: Study Time Incorrect

**Problem:** Study time doesn't match expected duration

**Solutions:**
1. Check `start_time` and `end_time` are set on sessions
2. Verify both timestamps are not null
3. Ensure times are in correct timezone

---

## Performance Testing

### Test with Large Dataset

```php
// Create 1000 quiz sessions for a user
php artisan tinker

$user = User::find(1);
$module = Module::first();

for ($i = 0; $i < 1000; $i++) {
    $session = QuizSession::create([
        'user_id' => $user->id,
        'module_id' => $module->id,
        'score' => rand(50, 100),
        'start_time' => now()->subDays(rand(1, 365)),
        'end_time' => now()->subDays(rand(1, 365))->addMinutes(15),
        'status' => 'completed',
    ]);
}
```

**Measure Response Time:**
```bash
time curl -X GET http://localhost:8000/api/statistics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Expected:** Response time < 500ms for 1000 sessions

---

## Validation Checklist

Before deploying to production:

- [ ] Statistics calculate correctly for new users
- [ ] Statistics update after completing quiz
- [ ] All four skills show accurate data
- [ ] Streak calculation works for consecutive days
- [ ] Streak breaks when day is skipped
- [ ] Study time accumulates correctly
- [ ] Activities show most recent first
- [ ] Activities limited to 10 items
- [ ] Percentages round correctly
- [ ] Response time acceptable (<500ms)
- [ ] No N+1 query problems
- [ ] Error handling for edge cases
- [ ] Token authentication works properly
- [ ] Unauthorized access returns 401

---

## Next Steps

After successful testing:

1. Deploy to staging environment
2. Test with real user data
3. Monitor performance metrics
4. Consider adding caching for heavy queries
5. Set up monitoring alerts
6. Document any edge cases discovered
7. Train support team on statistics features
