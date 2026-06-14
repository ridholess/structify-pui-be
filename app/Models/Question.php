<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Question extends Model
{
    use HasFactory;

    protected $guarded = [];

    /**
     * Expose the question's own audio clip URL in JSON/array output.
     */
    protected $appends = ['audio_url'];

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    /**
     * The listening section this question belongs to (holds the direction clip).
     */
    public function audio()
    {
        return $this->belongsTo(ListeningAudio::class, 'audio_id');
    }

    /**
     * Full URL to this question's own audio clip (listening only), or null.
     *
     * Uses asset() so the URL adopts the current request host: localhost for
     * the admin browser, the LAN IP for the mobile app.
     */
    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? asset('storage/'.$this->audio_path) : null;
    }
}
