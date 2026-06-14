<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * A listening question can carry its own audio clip (the conversation/
     * question prompt), in addition to belonging to a section (audio_id) that
     * holds the shared direction clip.
     */
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->string('audio_path')->nullable()->after('audio_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropColumn('audio_path');
        });
    }
};
