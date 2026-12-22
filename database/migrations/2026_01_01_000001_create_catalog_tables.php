<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 80)->unique();
            $table->string('slug', 90)->unique();
            $table->string('icon', 50)->default('Package');
            $table->string('description', 255)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seller_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('title', 160);
            $table->string('slug', 190)->unique();
            $table->text('description');
            $table->enum('listing_type', ['sell', 'exchange', 'giveaway', 'wanted'])->default('sell');
            $table->decimal('price', 10, 2)->default(0.00);
            $table->boolean('is_negotiable')->default(true);
            $table->enum('item_condition', ['new', 'like_new', 'good', 'fair', 'used'])->default('good');
            $table->string('meetup_location', 140)->default('BAUET Central Library');
            $table->string('exchange_preference', 255)->nullable();
            $table->enum('status', ['available', 'reserved', 'sold', 'exchanged', 'closed', 'removed'])->default('available');
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();

            $table->index(['status', 'listing_type', 'category_id', 'created_at'], 'idx_products_browse');
            $table->index(['seller_id', 'status'], 'idx_products_seller');
            $table->index('price', 'idx_products_price');
        });

        Schema::create('product_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('image_path', 255);
            $table->boolean('is_primary')->default(false);
            $table->unsignedTinyInteger('sort_order')->default(0);
            $table->timestamps();

            $table->index(['product_id', 'sort_order'], 'idx_pimages_product');
        });

        Schema::create('favorites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('product_id')->constrained('products')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_id', 'product_id'], 'uq_favorites_user_product');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favorites');
        Schema::dropIfExists('product_images');
        Schema::dropIfExists('products');
        Schema::dropIfExists('categories');
    }
};
