<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ExchangeRequest extends Model
{
    protected $fillable = [
        'target_product_id',
        'offered_product_id',
        'requester_id',
        'owner_id',
        'message',
        'proposed_meetup',
        'status',
        'requester_confirmed',
        'owner_confirmed',
    ];

    protected function casts(): array
    {
        return [
            'requester_confirmed' => 'boolean',
            'owner_confirmed' => 'boolean',
        ];
    }

    public function targetProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'target_product_id');
    }

    public function offeredProduct(): BelongsTo
    {
        return $this->belongsTo(Product::class, 'offered_product_id');
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function transaction(): HasOne
    {
        return $this->hasOne(Transaction::class, 'exchange_request_id');
    }
}
