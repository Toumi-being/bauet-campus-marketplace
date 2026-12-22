<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class AuditService
{
    public static function log(
        string $action,
        ?int $userId = null,
        ?string $entityType = null,
        ?int $entityId = null,
        ?string $details = null,
        ?Request $request = null
    ): void {
        try {
            ActivityLog::create([
                'user_id' => $userId ?? auth()->id(),
                'action' => $action,
                'entity_type' => $entityType,
                'entity_id' => $entityId,
                'ip_address' => $request?->ip() ?? request()?->ip(),
                'details' => $details,
            ]);
        } catch (\Throwable $e) {
            logger()->warning('Audit log failed: '.$e->getMessage());
        }
    }
}
