<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Transaction extends Model
{
    protected $fillable = [
        'transaction_code',
        'transaction_type',
        'buy_request_id',
        'exchange_request_id',
        'initiator_id',
        'counterparty_id',
        'agreed_amount',
        'payment_method',
        'payment_status',
        'payment_reference',
        'payer_account',
        'paid_at',
        'meetup_location',
        'initiator_confirmed',
        'counterparty_confirmed',
        'status',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'agreed_amount' => 'decimal:2',
            'initiator_confirmed' => 'boolean',
            'counterparty_confirmed' => 'boolean',
            'completed_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    public function buyRequest(): BelongsTo
    {
        return $this->belongsTo(BuyRequest::class);
    }

    public function exchangeRequest(): BelongsTo
    {
        return $this->belongsTo(ExchangeRequest::class);
    }

    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiator_id');
    }

    public function counterparty(): BelongsTo
    {
        return $this->belongsTo(User::class, 'counterparty_id');
    }

    public function items(): HasMany
    {
        return $this->hasMany(TransactionItem::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    public function involvesUser(int $userId): bool
    {
        return $this->initiator_id === $userId || $this->counterparty_id === $userId;
    }
}
