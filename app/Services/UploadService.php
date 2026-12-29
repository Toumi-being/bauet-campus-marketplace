<?php

namespace App\Services;

use App\Models\StoredFile;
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

        $mime = $info['mime'];
        $rawBytes = file_get_contents($realPath);
        if ($rawBytes === false) {
            throw new RuntimeException('Failed to read uploaded image.');
        }

        // Persist in PostgreSQL so images never vanish across ephemeral container restarts (Render/Docker)
        $uuid = Str::uuid()->toString();
        StoredFile::create([
            'uuid' => $uuid,
            'folder' => trim($folder, '/'),
            'mime_type' => $mime,
            'data' => base64_encode($rawBytes),
        ]);

        return '/media/'.$uuid;
    }

    public static function deletePublicFile(?string $publicPath): void
    {
        if (! $publicPath) {
            return;
        }

        if (str_starts_with($publicPath, '/media/')) {
            $uuid = substr($publicPath, strlen('/media/'));
            StoredFile::where('uuid', $uuid)->delete();
            return;
        }

        if (str_starts_with($publicPath, '/storage/')) {
            $relative = substr($publicPath, strlen('/storage/'));
            Storage::disk('public')->delete($relative);
        }
    }
}
