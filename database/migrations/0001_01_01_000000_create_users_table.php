<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->string('full_name', 120);
            $table->string('email', 190)->unique();
            $table->string('student_id', 30)->unique();
            $table->string('department', 60)->default('CSE');
            $table->string('batch', 25)->nullable();
            $table->string('phone', 25)->nullable();
            $table->string('hall_or_address', 160)->nullable();
            $table->string('bio', 400)->nullable();
            $table->string('avatar_path', 255)->nullable();
            $table->string('password');
            $table->enum('role', ['student', 'admin'])->default('student');
            $table->boolean('is_verified')->default(false);
            $table->timestamp('email_verified_at')->nullable();
            $table->enum('status', ['active', 'suspended'])->default('active');
            $table->string('suspended_reason', 255)->nullable();
            $table->rememberToken();
            $table->timestamps();

            $table->index(['role', 'status'], 'idx_users_role_status');
            $table->index('department', 'idx_users_department');
        });

        Schema::create('verification_tokens', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('token', 128)->unique();
            $table->enum('purpose', ['email_verify', 'password_reset'])->default('email_verify');
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'purpose'], 'idx_vtokens_user_purpose');
        });

        Schema::create('password_reset_tokens', function (Blueprint $table) {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::create('sessions', function (Blueprint $table) {
            $table->string('id')->primary();
            $table->foreignId('user_id')->nullable()->index();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->longText('payload');
            $table->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('verification_tokens');
        Schema::dropIfExists('users');
    }
};
