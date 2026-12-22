<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class UploadService
{
    private const ALLOWED_MIMES = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    public static function storeImage(UploadedFile $file, string $folder = 'products'): string
    {
        $realPath = $file->getRealPath();
        if (! $realPath || ! is_file($realPath)) {
            throw new RuntimeException('Invalid uploaded file.');
        }

        $info = @getimagesize($realPath);
        if ($info === false || ! isset($info['mime']) || ! array_key_exists($info['mime'], self::ALLOWED_MIMES)) {
            throw new RuntimeException('Only genuine JPG, PNG, or WEBP images are allowed.');
        }

        $ext = self::ALLOWED_MIMES[$info['mime']];
        $filename = Str::uuid()->toString().'.'.$ext;
        $relativeDir = 'uploads/'.trim($folder, '/');

        $storedPath = $file->storeAs($relativeDir, $filename, 'public');
        if (! $storedPath) {
            throw new RuntimeException('Failed to save uploaded image.');
        }

        return '/storage/'.$storedPath;
    }

    public static function deletePublicFile(?string $publicPath): void
    {
        if (! $publicPath || ! str_starts_with($publicPath, '/storage/')) {
            return;
        }
        $relative = substr($publicPath, strlen('/storage/'));
        Storage::disk('public')->delete($relative);
    }
}
