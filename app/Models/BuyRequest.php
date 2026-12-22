<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class BuyRequest extends Model
{
    protected $fillable = [
        'product_id',
        'buyer_id',
        'offered_price',
        'message',
        'proposed_meetup',
        'payment_method',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'offered_price' => 'decimal:2',
        ];
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function transaction(): HasOne
    {
        return $this->hasOne(Transaction::class, 'buy_request_id');
    }
}
