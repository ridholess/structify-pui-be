<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ListeningAudio extends Model
{
    use HasFactory;

    protected $guarded = [];

    /**
     * Explicit table name: Laravel treats "audio" as uncountable, so it would
     * otherwise resolve to "listening_audio" instead of "listening_audios".
     */
    protected $table = 'listening_audios';

    /**
     * Expose the full audio URL in JSON/array output (API + Inertia).
     */
    protected $appends = ['audio_url'];

    public function module()
    {
        return $this->belongsTo(Module::class);
    }

    public function questions()
    {
        return $this->hasMany(Question::class, 'audio_id');
    }

    /**
     * Full URL to the audio clip.
     *
     * Uses asset() so the URL adopts the current request host: the admin
     * browser gets the localhost URL while the mobile app (hitting the server
     * via its LAN IP) gets a URL it can actually reach.
     */
    public function getAudioUrlAttribute(): ?string
    {
        return $this->audio_path ? asset('storage/'.$this->audio_path) : null;
    }
}
