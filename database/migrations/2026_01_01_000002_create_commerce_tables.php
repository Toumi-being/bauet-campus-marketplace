<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buy_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('buyer_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('offered_price', 10, 2)->default(0.00);
            $table->text('message')->nullable();
            $table->string('proposed_meetup', 150)->nullable();
            $table->enum('status', ['pending', 'accepted', 'rejected', 'cancelled', 'completed'])->default('pending');
            $table->timestamps();

            $table->index(['product_id', 'status'], 'idx_buyreq_product_status');
            $table->index(['buyer_id', 'created_at'], 'idx_buyreq_buyer');
        });

        Schema::create('exchange_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('target_product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('offered_product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('requester_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('owner_id')->constrained('users')->cascadeOnDelete();
            $table->text('message')->nullable();
            $table->string('proposed_meetup', 150)->nullable();
            $table->enum('status', ['pending', 'accepted', 'rejected', 'cancelled', 'completed'])->default('pending');
            $table->boolean('requester_confirmed')->default(false);
            $table->boolean('owner_confirmed')->default(false);
            $table->timestamps();

            $table->index(['target_product_id', 'status'], 'idx_exch_target_status');
            $table->index(['offered_product_id', 'status'], 'idx_exch_offered_status');
            $table->index(['requester_id', 'owner_id'], 'idx_exch_users');
        });

        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_code', 32)->unique();
            $table->enum('transaction_type', ['buy', 'exchange', 'giveaway']);
            $table->foreignId('buy_request_id')->nullable()->constrained('buy_requests')->nullOnDelete();
            $table->foreignId('exchange_request_id')->nullable()->constrained('exchange_requests')->nullOnDelete();
            $table->foreignId('initiator_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('counterparty_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('agreed_amount', 10, 2)->default(0.00);
            $table->string('meetup_location', 150)->nullable();
            $table->boolean('initiator_confirmed')->default(false);
            $table->boolean('counterparty_confirmed')->default(false);
            $table->enum('status', ['in_progress', 'completed', 'cancelled'])->default('in_progress');
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['initiator_id', 'counterparty_id', 'status'], 'idx_tx_participants');
        });

        Schema::create('transaction_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained('transactions')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->foreignId('from_user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('to_user_id')->constrained('users')->cascadeOnDelete();
            $table->enum('item_role', ['primary', 'exchange_offer'])->default('primary');
            $table->decimal('agreed_price', 10, 2)->default(0.00);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaction_items');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('exchange_requests');
        Schema::dropIfExists('buy_requests');
    }
};
