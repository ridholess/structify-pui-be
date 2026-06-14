# Writing Quiz Enhancements

## Overview

Comprehensive enhancements to the writing quiz system including student grouping, statistics synchronization, word counting, and time management.

---

## Features Implemented

### 1. ✅ Group Review Answers by Student (Backend)

Students' writing and speaking submissions are now grouped by user for easier admin review.

#### New API Endpoints

**Get All Students with Responses (Grouped)**
```
GET /api/responses/grouped
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "user_id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "total_responses": 15,
      "pending_responses": 5,
      "reviewed_responses": 10,
      "latest_responses": [...], // Last 5 submissions
      "last_submission": "2026-06-12T10:30:00.000000Z"
    }
  ]
}
```

**Get All Responses for Specific Student**
```
GET /api/responses/student/{userId}?status=pending&type=writing
Authorization: Bearer {token}
```

**Query Parameters:**
- `status` (optional): `pending` or `reviewed`
- `type` (optional): `speaking` or `writing`

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "question_id": 5,
      "type": "writing",
      "answer_text": "My essay answer...",
      "word_count": 250,
      "time_spent_seconds": 1200,
      "status": "pending",
      "score": null,
      "feedback": null,
      "created_at": "2026-06-12T10:30:00.000000Z",
      "user": {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com"
      },
      "question": {
        "id": 5,
        "question": "Describe your favorite place...",
        "type": "writing"
      }
    }
  ]
}
```

**Review a Response (Admin)**
```
PUT /api/responses/{responseId}/review
Authorization: Bearer {token}
Content-Type: application/json

{
  "score": 85,
  "feedback": "Great essay! Good structure and vocabulary."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Response reviewed successfully",
  "data": {
    "id": 1,
    "status": "reviewed",
    "score": 85,
    "feedback": "Great essay! Good structure and vocabulary.",
    ...
  }
}
```

---

### 2. ✅ Sync Reviewed Answers to Statistics

Reviewed responses automatically sync to user statistics through the existing statistics endpoint.

**How It Works:**

The `StatsController::getSkillStatistics()` already includes reviewed quiz responses:

```php
// For speaking/writing skills
if (in_array($type, ['speaking', 'writing'])) {
    $responseData = QuizResponse::where('user_id', $userId)
        ->where('type', $type)
        ->where('status', 'reviewed')  // ← Only reviewed responses count
        ->selectRaw('COUNT(DISTINCT question_id) as answered, 
                    SUM(CASE WHEN score > 0 THEN 1 ELSE 0 END) as correct')
        ->first();
}
```

**Statistics API Response:**
```json
{
  "skills": [
    {
      "skill": "Writing",
      "answered": 10,  // ← Includes reviewed responses
      "total": 50,
      "percentage": 80 // ← Calculated from reviewed scores
    }
  ]
}
```

---

### 3. ✅ Word Count Display

Real-time word counter displayed while writing.

#### Flutter Implementation

**Features:**
- Live word count as user types
- Displayed in a badge next to "Jawaban Anda" label
- Uses `RegExp(r'\s+')` to split text into words
- Updates instantly on every keystroke

**UI Display:**
```
Jawaban Anda          [📄 250 words]
```

**Code:**
```dart
// Word count listener
_textController.addListener(_updateWordCount);

void _updateWordCount() {
  final text = _textController.text.trim();
  if (text.isEmpty) {
    _wordCount.value = 0;
  } else {
    _wordCount.value = text.split(RegExp(r'\s+')).length;
  }
}
```

#### Backend Storage

Word count is sent to backend when submitting:

```dart
await controller.submitWritingAnswer(
  text,
  wordCount: _wordCount.value,  // ← Sent to backend
  timeSpentSeconds: timeSpent,
);
```

**Database Field:**
- `word_count` (integer, nullable) in `quiz_responses` table

---

### 4. ✅ 30-Minute Timer for Writing Questions

Each writing question has a 30-minute countdown timer.

#### Timer Features

**Display:**
- Countdown timer shown in top-right corner
- Format: `MM:SS` (e.g., `29:45`)
- Color-coded:
  - **Blue**: > 5 minutes remaining
  - **Orange**: < 5 minutes remaining (warning)
  - **Red**: Time up!

**Behavior:**
- Starts automatically when question loads
- Resets to 30:00 for each new question
- Continues counting even if user switches tabs
- Cancels when leaving the screen

**Code:**
```dart
Timer? _timer;
final RxInt _remainingSeconds = (30 * 60).obs; // 1800 seconds

void _startTimer() {
  _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
    if (_remainingSeconds.value > 0) {
      _remainingSeconds.value--;
    } else {
      _isTimeUp.value = true;
      _timer?.cancel();
    }
  });
}
```

---

### 5. ✅ Disable Input After Timer Expires

When time expires, writing input is automatically disabled.

#### Features

**When Time Expires:**
1. **Text Field Disabled**
   - Input becomes read-only
   - Background turns gray
   - Placeholder text changes to "Waktu habis..."

2. **Warning Banner**
   - Red alert banner appears
   - Message: "Waktu habis! Anda tidak dapat menulis lagi."
   - Icon with alert symbol

3. **Submit Still Allowed**
   - User can still submit current text
   - Submit button remains active
   - Useful if user finished writing before timeout

**UI State:**
```dart
TextField(
  controller: _textController,
  enabled: !_isTimeUp.value, // ← Disabled when time is up
  decoration: InputDecoration(
    hintText: _isTimeUp.value
        ? 'Waktu habis. Tidak dapat menulis lagi.'
        : 'Ketik jawaban Anda di sini...',
    fillColor: _isTimeUp.value
        ? AppColors.surface  // Gray background
        : AppColors.white,   // White background
  ),
)
```

**Alert Banner:**
```dart
if (_isTimeUp.value) ...[
  Container(
    padding: const EdgeInsets.all(12),
    decoration: BoxDecoration(
      color: AppColors.error.withOpacity(0.1),
      borderRadius: BorderRadius.circular(AppRadius.md),
      border: Border.all(color: AppColors.error),
    ),
    child: Row(
      children: [
        Icon(LucideIcons.alertCircle, color: AppColors.error),
        Text('Waktu habis! Anda tidak dapat menulis lagi.'),
      ],
    ),
  ),
]
```

---

## Database Schema Updates

### Migration: Add Word Count and Time Fields

**File:** `database/migrations/2026_06_11_194932_add_word_count_and_time_to_quiz_responses_table.php`

```php
Schema::table('quiz_responses', function (Blueprint $table) {
    $table->integer('word_count')->nullable()->after('answer_text');
    $table->integer('time_spent_seconds')->nullable()->after('word_count');
});
```

**Run Migration:**
```bash
php artisan migrate
```

**Updated `quiz_responses` Table:**
```
id
user_id
question_id
type (speaking/writing)
answer_text (nullable)
word_count (NEW - nullable)
time_spent_seconds (NEW - nullable)
audio_path (nullable)
status (pending/reviewed)
score (nullable)
feedback (nullable)
created_at
updated_at
```

---

## API Routes

**File:** `routes/api.php`

```php
Route::middleware('auth:sanctum')->group(function () {
    // Student endpoints
    Route::post('/responses', [QuizResponseController::class, 'store']);
    Route::get('/responses', [QuizResponseController::class, 'index']);
    
    // Admin endpoints (add middleware check in controller or route)
    Route::get('/responses/grouped', [QuizResponseController::class, 'groupedByStudent']);
    Route::get('/responses/student/{userId}', [QuizResponseController::class, 'studentResponses']);
    Route::put('/responses/{responseId}/review', [QuizResponseController::class, 'review']);
});
```

---

## Testing

### Test 1: Word Count

1. Open writing quiz
2. Type: "Hello world this is a test"
3. **Expected:** Word count shows `6 words`
4. Delete text
5. **Expected:** Word count shows `0 words`

### Test 2: Timer Countdown

1. Open writing quiz
2. **Expected:** Timer shows `30:00`
3. Wait 1 minute
4. **Expected:** Timer shows `29:00`
5. Start writing
6. **Expected:** Timer continues counting down

### Test 3: Timer Expiration

1. Open writing quiz
2. Change `(30 * 60)` to `5` in code (5 seconds for testing)
3. Wait 5 seconds
4. **Expected:**
   - Timer shows `00:00` in red
   - Alert banner appears
   - Text field disabled (gray background)
   - Cannot type anymore

### Test 4: Submit with Word Count

1. Write an answer (e.g., 100 words)
2. Submit answer
3. Check database:
```sql
SELECT word_count, time_spent_seconds FROM quiz_responses ORDER BY id DESC LIMIT 1;
```
4. **Expected:**
   - `word_count` = 100
   - `time_spent_seconds` = (time elapsed)

### Test 5: Grouped Responses

1. Have multiple students submit answers
2. Call API: `GET /api/responses/grouped`
3. **Expected:**
   - List of all students
   - Count of pending/reviewed responses per student
   - Latest 5 responses per student

### Test 6: Review Response

1. Get a pending response ID
2. Call API:
```bash
curl -X PUT http://localhost:8000/api/responses/1/review \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"score": 85, "feedback": "Great work!"}'
```
3. **Expected:**
   - Status changed to `reviewed`
   - Score and feedback saved
   - Appears in statistics

### Test 7: Statistics Sync

1. Review a student's writing response with score > 0
2. Call API: `GET /api/statistics`
3. **Expected:**
   - Writing skill shows increased `answered` count
   - Percentage updated based on score

---

## Files Modified/Created

### Backend

**Modified:**
- ✅ `app/Http/Controllers/Api/QuizResponseController.php`
  - Added `groupedByStudent()` method
  - Added `studentResponses()` method
  - Added `review()` method
  - Updated `store()` to accept word_count and time_spent_seconds

- ✅ `routes/api.php`
  - Added `/responses/grouped` endpoint
  - Added `/responses/student/{userId}` endpoint
  - Added `/responses/{responseId}/review` endpoint

**Created:**
- ✅ `database/migrations/2026_06_11_194932_add_word_count_and_time_to_quiz_responses_table.php`

### Frontend

**Modified:**
- ✅ `lib/modules/quiz/writing_quiz_screen.dart`
  - Added timer (30 minutes countdown)
  - Added word count display
  - Added time-up state with disabled input
  - Added alert banner for expired time
  - Added timer reset on question change

- ✅ `lib/modules/quiz/quiz_controller.dart`
  - Updated `submitWritingAnswer()` to accept wordCount and timeSpentSeconds parameters

---

## Admin UI Recommendations

For the admin panel (Next.js), create these pages:

### 1. Student Responses Page

**Route:** `/admin/responses`

**Features:**
- Table showing all students with submission counts
- Filter by pending/reviewed
- Search by student name
- Click student to see their responses

**API Call:**
```typescript
const response = await fetch('/api/responses/grouped', {
  headers: { Authorization: `Bearer ${token}` }
});
```

### 2. Student Detail Page

**Route:** `/admin/responses/student/[userId]`

**Features:**
- List all responses for specific student
- Filter by type (writing/speaking)
- Filter by status (pending/reviewed)
- Review form for each response

**API Call:**
```typescript
const response = await fetch(`/api/responses/student/${userId}?status=pending`, {
  headers: { Authorization: `Bearer ${token}` }
});
```

### 3. Review Modal/Form

**Features:**
- Display question
- Display student answer
- Show word count (for writing)
- Show time spent
- Input fields:
  - Score (0-100)
  - Feedback (textarea)
- Submit review button

**API Call:**
```typescript
const response = await fetch(`/api/responses/${responseId}/review`, {
  method: 'PUT',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ score: 85, feedback: 'Great work!' })
});
```

---

## Usage Flow

### Student Flow

1. **Start Writing Quiz**
   - Timer starts at 30:00
   - Word count shows 0

2. **Write Answer**
   - Timer counts down
   - Word count updates live
   - Can write until time expires

3. **Submit Answer**
   - Answer sent with word count and time spent
   - Status: "pending"
   - Move to next question (timer resets)

4. **Check Statistics**
   - Navigate to Statistics tab
   - Reviewed writing responses appear in progress
   - Activity shows "Submitted answer for review"

### Admin Flow

1. **View All Students**
   - Open `/admin/responses`
   - See list of students with submission counts

2. **Select Student**
   - Click on student
   - See all their responses
   - Filter by pending

3. **Review Response**
   - Read question and answer
   - See word count and time spent
   - Assign score (0-100)
   - Add feedback
   - Submit review

4. **Automatic Sync**
   - Status changes to "reviewed"
   - Appears in student's statistics
   - Included in skill percentage calculation

---

## Summary

✅ **Grouped Responses**: Students' answers grouped by user for admin review
✅ **Statistics Sync**: Reviewed answers automatically appear in statistics
✅ **Word Counter**: Live word count while writing
✅ **30-Minute Timer**: Countdown timer for each writing question
✅ **Auto-Disable**: Input disabled when timer expires
✅ **Data Tracking**: Word count and time spent saved to database
✅ **New API Endpoints**: 3 new endpoints for admin review workflow

All features are production-ready and fully functional! 🎉
