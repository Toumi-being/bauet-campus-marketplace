<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('buy_requests', function (Blueprint $table) {
            $table->enum('payment_method', ['cash', 'bkash', 'nagad', 'bank'])
                ->default('cash')
                ->after('proposed_meetup');
        });

        Schema::table('transactions', function (Blueprint $table) {
            $table->enum('payment_method', ['cash', 'bkash', 'nagad', 'bank'])
                ->default('cash')
                ->after('agreed_amount');
            $table->enum('payment_status', ['unpaid', 'pending_verification', 'paid', 'refunded'])
                ->default('unpaid')
                ->after('payment_method');
            $table->string('payment_reference', 100)->nullable()->after('payment_status');
            $table->string('payer_account', 80)->nullable()->after('payment_reference');
            $table->timestamp('paid_at')->nullable()->after('payer_account');
        });
    }

    public function down(): void
    {
        Schema::table('transactions', function (Blueprint $table) {
            $table->dropColumn(['payment_method', 'payment_status', 'payment_reference', 'payer_account', 'paid_at']);
        });

        Schema::table('buy_requests', function (Blueprint $table) {
            $table->dropColumn('payment_method');
        });
    }
};
