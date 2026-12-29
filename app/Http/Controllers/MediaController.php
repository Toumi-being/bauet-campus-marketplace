<?php

namespace App\Http\Controllers;

use App\Models\StoredFile;
use Illuminate\Http\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class MediaController extends Controller
{
    public function show(string $uuid): Response
    {
        $file = StoredFile::where('uuid', $uuid)->firstOrFail();
        $binary = base64_decode($file->data, true);

        if ($binary === false) {
            abort(404);
        }

        return response($binary, 200, [
            'Content-Type' => $file->mime_type,
            'Cache-Control' => 'public, max-age=31536000, immutable',
        ]);
    }

    public function fallbackDemo(string $filename): BinaryFileResponse|Response
    {
        $safe = basename($filename);
        $demoPath = public_path('demo-images/'.$safe);

        if (is_file($demoPath)) {
            return response()->file($demoPath, [
                'Content-Type' => str_ends_with($safe, '.svg') ? 'image/svg+xml' : 'application/octet-stream',
                'Cache-Control' => 'public, max-age=2592000',
            ]);
        }

        abort(404);
    }
}
