# Statistics API Documentation

## Overview

The Statistics API provides comprehensive learning analytics for users, including skill-based progress tracking, overall performance metrics, learning streaks, and activity history.

## Endpoints

### 1. Get User Statistics

**Endpoint:** `GET /api/statistics`

**Authentication:** Required (Bearer Token)

**Description:** Returns comprehensive user statistics including skill progress, overall metrics, and recent activities.

---

## Request

### Headers
```
Authorization: Bearer {token}
Accept: application/json
```

### Parameters
None

---

## Response

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Statistics retrieved successfully",
  "data": {
    "skills": [
      {
        "skill": "Listening",
        "answered": 45,
        "total": 539,
        "percentage": 78
      },
      {
        "skill": "Reading",
        "answered": 60,
        "total": 489,
        "percentage": 85
      },
      {
        "skill": "Speaking",
        "answered": 12,
        "total": 46,
        "percentage": 75
      },
      {
        "skill": "Writing",
        "answered": 8,
        "total": 50,
        "percentage": 62
      }
    ],
    "overall": {
      "total_questions": 1124,
      "total_answered": 125,
      "total_correct": 98,
      "study_time_minutes": 450,
      "current_streak": 7,
      "longest_streak": 15
    },
    "activities": [
      {
        "skill": "Listening",
        "action": "Completed: Listening Comprehension",
        "questions_answered": 10,
        "correct_answers": 8,
        "date": "2026-06-12",
        "time_ago": "2 hours ago"
      },
      {
        "skill": "Reading",
        "action": "Completed: Reading Practice",
        "questions_answered": 15,
        "correct_answers": 13,
        "date": "2026-06-11",
        "time_ago": "1 day ago"
      },
      {
        "skill": "Speaking",
        "action": "Submitted answer for review",
        "questions_answered": 1,
        "correct_answers": 1,
        "date": "2026-06-10",
        "time_ago": "2 days ago"
      }
    ]
  }
}
```

### Error Response (401 Unauthorized)

```json
{
  "message": "Unauthenticated."
}
```

---

## Response Fields

### Skills Array

| Field | Type | Description |
|-------|------|-------------|
| `skill` | string | Skill name (Listening, Reading, Speaking, Writing) |
| `answered` | integer | Number of unique questions answered by the user for this skill |
| `total` | integer | Total number of questions available in the system for this skill |
| `percentage` | integer | Accuracy percentage (correct answers / total answered × 100) |

### Overall Object

| Field | Type | Description |
|-------|------|-------------|
| `total_questions` | integer | Total questions available in the entire system |
| `total_answered` | integer | Total unique questions answered by the user (all skills) |
| `total_correct` | integer | Total correct answers across all questions |
| `study_time_minutes` | integer | Total study time in minutes (calculated from session durations) |
| `current_streak` | integer | Current consecutive days of learning activity |
| `longest_streak` | integer | Longest consecutive days streak ever achieved |

**Calculated Client-Side:**
- `accuracy_percentage = (total_correct / total_answered) × 100`
- `formatted_study_time = "Xh Ym"` format

### Activities Array

Recent learning activities ordered by most recent first (limited to 10 items).

| Field | Type | Description |
|-------|------|-------------|
| `skill` | string | Primary skill for this activity |
| `action` | string | Description of the activity (e.g., "Completed: Module Name" or "Submitted answer for review") |
| `questions_answered` | integer | Number of questions answered in this activity |
| `correct_answers` | integer | Number of correct answers in this activity |
| `date` | string | Date of the activity (YYYY-MM-DD format) |
| `time_ago` | string | Human-readable time difference (e.g., "2 hours ago", "1 day ago") |

**Calculated Client-Side:**
- `accuracy_percentage = (correct_answers / questions_answered) × 100`

---

## Implementation Details

### Data Sources

The statistics are calculated from the following database tables:

1. **quiz_sessions**: Completed quiz sessions with scores and timestamps
2. **user_answers**: Individual answers for objective questions (A/B/C/D) with correctness tracking
3. **quiz_responses**: Open-ended answers for speaking/writing questions with admin review
4. **questions**: All available questions with type classification (listening, reading, speaking, writing)

### Skill Progress Calculation

For each skill type (listening, reading, speaking, writing):

1. **Total Questions**: Count all questions in the system with `type = skill`
2. **Answered Questions**: 
   - Count unique questions from `user_answers` joined with `quiz_sessions`
   - Add unique reviewed `quiz_responses` for speaking/writing
3. **Correct Answers**:
   - Count `user_answers` where `is_correct = 1`
   - Add `quiz_responses` where `status = 'reviewed'` and `score > 0`
4. **Percentage**: `(correct_answers / answered_questions) × 100`

### Overall Statistics Calculation

- **Total Questions**: Count all questions in the database
- **Total Answered**: Sum of unique answered questions across all skills
- **Total Correct**: Sum of correct answers across all skills
- **Study Time**: Sum of `(end_time - start_time)` for all completed sessions
- **Streaks**: Calculated from unique session dates (see Streak Algorithm below)

### Streak Algorithm

**Current Streak:**
1. Get unique dates when user completed sessions (most recent first)
2. If today or yesterday has a session, start counting
3. Count consecutive days backwards until a gap is found
4. If no recent activity (>1 day gap), current streak = 0

**Longest Streak:**
1. Iterate through all unique session dates
2. Count consecutive days
3. Reset counter when gap > 1 day is found
4. Return maximum streak found

### Activity History

Activities are collected from two sources:

1. **Quiz Sessions**: 
   - Get recent completed sessions with module information
   - Aggregate answers to determine primary skill and accuracy
   - Action: "Completed: [Module Name]"

2. **Quiz Responses**:
   - Get recent reviewed speaking/writing submissions
   - Action: "Submitted answer for review"

All activities are sorted by date (most recent first) and limited to 10 items.

---

## Database Schema

### Required Tables

```sql
-- quiz_sessions
id, user_id, module_id, score, start_time, end_time, status, created_at

-- user_answers
id, quiz_session_id, question_id, user_answer, is_correct

-- quiz_responses
id, user_id, question_id, type, answer_text, audio_path, 
status, score, feedback, created_at

-- questions
id, module_id, type, question, option_a, option_b, option_c, 
option_d, correct_answer, audio_path

-- modules
id, title, description
```

### Required Relationships

- `QuizSession` belongsTo `User`, `Module`
- `QuizSession` hasMany `UserAnswer`
- `UserAnswer` belongsTo `QuizSession`, `Question`
- `QuizResponse` belongsTo `User`, `Question`
- `Question` belongsTo `Module`

---

## Performance Considerations

### Optimization Strategies

1. **Indexed Columns**: Ensure indexes on:
   - `quiz_sessions.user_id`
   - `user_answers.quiz_session_id`
   - `user_answers.question_id`
   - `quiz_responses.user_id`
   - `questions.type`

2. **Caching**: Consider caching statistics for users with high query frequency:
   ```php
   Cache::remember("user_stats_{$userId}", 300, function() {
       return $this->calculateStatistics($userId);
   });
   ```

3. **Query Optimization**:
   - Uses `selectRaw` for aggregations
   - Minimizes N+1 queries with eager loading
   - Uses `distinct` for unique counts

4. **Background Jobs**: For heavy calculations, consider:
   - Daily statistics refresh via scheduled job
   - Store pre-calculated stats in a `user_statistics` table

### Example Background Job

```php
// app/Jobs/UpdateUserStatistics.php
public function handle()
{
    $users = User::where('last_activity', '>', now()->subDays(7))->get();
    
    foreach ($users as $user) {
        $stats = app(StatsController::class)->calculateStats($user->id);
        
        UserStatistic::updateOrCreate(
            ['user_id' => $user->id],
            ['data' => json_encode($stats), 'updated_at' => now()]
        );
    }
}
```

---

## Testing

### Manual Testing

```bash
# Get user statistics (replace {token} with actual token)
curl -X GET http://localhost:8000/api/statistics \
  -H "Authorization: Bearer {token}" \
  -H "Accept: application/json"
```

### Unit Tests Example

```php
public function test_user_can_get_statistics()
{
    $user = User::factory()->create();
    
    // Create test data
    $session = QuizSession::factory()->create([
        'user_id' => $user->id,
        'status' => 'completed',
    ]);
    
    UserAnswer::factory()->count(10)->create([
        'quiz_session_id' => $session->id,
        'is_correct' => true,
    ]);
    
    $response = $this->actingAs($user)
        ->getJson('/api/statistics');
    
    $response->assertStatus(200)
        ->assertJsonStructure([
            'success',
            'message',
            'data' => [
                'skills',
                'overall' => [
                    'total_questions',
                    'total_answered',
                    'total_correct',
                    'study_time_minutes',
                    'current_streak',
                    'longest_streak',
                ],
                'activities',
            ],
        ]);
}
```

---

## Error Handling

The endpoint handles the following scenarios:

1. **No Authentication**: Returns 401 Unauthorized
2. **No Data**: Returns empty arrays with zero values
3. **Database Errors**: Returns 500 Internal Server Error (logged)

---

## Migration Requirements

Ensure all required migrations are run:

```bash
php artisan migrate
```

Required migrations:
- `create_users_table`
- `create_modules_table`
- `create_questions_table`
- `create_quiz_sessions_table`
- `create_user_answers_table`
- `create_quiz_responses_table`

---

## Future Enhancements

1. **Time-based Analytics**: Weekly/monthly progress charts
2. **Skill Recommendations**: Suggest skills that need improvement
3. **Comparative Analytics**: Compare with peer average
4. **Achievement Badges**: Unlock achievements based on milestones
5. **Study Time Goals**: Set and track daily/weekly study goals
6. **Question Difficulty Tracking**: Track performance by difficulty level
7. **Topic-based Analysis**: Break down by specific topics within skills

---

## Changelog

### Version 1.0 (2026-06-12)
- Initial implementation
- Real-time calculation from database
- Support for all four skills (Listening, Reading, Speaking, Writing)
- Activity history tracking
- Streak calculation
- Study time tracking
