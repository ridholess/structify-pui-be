<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class QuizResponse extends Model
{
    use HasFactory;

    protected $guarded = [];

    /**
     * Expose the recording URL in JSON/array output.
     */
    protected $appends = ['audio_url'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function question()
    {
        return $this->belongsTo(Question::class);
    }

    /**
     * Full URL to the speaking recording (host-aware), or null for writing.
     */
    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? asset('storage/'.$this->audio_path) : null;
    }
}
