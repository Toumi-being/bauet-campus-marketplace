<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'seller_id',
        'category_id',
        'title',
        'slug',
        'description',
        'listing_type',
        'price',
        'original_price',
        'is_negotiable',
        'item_condition',
        'meetup_location',
        'exchange_preference',
        'status',
        'views_count',
        'is_featured',
        'bumped_at',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'original_price' => 'decimal:2',
            'is_negotiable' => 'boolean',
            'views_count' => 'integer',
            'is_featured' => 'boolean',
            'bumped_at' => 'datetime',
        ];
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }

    public function buyRequests(): HasMany
    {
        return $this->hasMany(BuyRequest::class);
    }

    public function incomingExchangeRequests(): HasMany
    {
        return $this->hasMany(ExchangeRequest::class, 'target_product_id');
    }

    public function outgoingExchangeRequests(): HasMany
    {
        return $this->hasMany(ExchangeRequest::class, 'offered_product_id');
    }

    public function reports(): HasMany
    {
        return $this->hasMany(Report::class, 'reported_product_id');
    }

    public function questions(): HasMany
    {
        return $this->hasMany(ProductQuestion::class)->latest();
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function canBeEdited(): bool
    {
        return in_array($this->status, ['available', 'closed'], true);
    }
}
