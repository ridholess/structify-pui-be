<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Open-ended answers (speaking voice recordings and writing text) submitted
     * by students for an admin to review and grade.
     */
    public function up(): void
    {
        Schema::create('quiz_responses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('question_id')->constrained()->onDelete('cascade');
            $table->enum('type', ['speaking', 'writing']);
            $table->text('answer_text')->nullable();   // writing
            $table->string('audio_path')->nullable();   // speaking
            $table->enum('status', ['pending', 'reviewed'])->default('pending');
            $table->integer('score')->nullable();       // admin-assigned
            $table->text('feedback')->nullable();       // admin feedback
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('quiz_responses');
    }
};
