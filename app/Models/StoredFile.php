<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoredFile extends Model
{
    protected $fillable = ['uuid', 'folder', 'mime_type', 'data'];
}
