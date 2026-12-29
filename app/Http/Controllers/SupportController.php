<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class SupportController extends Controller
{
    public function help(): Response
    {
        return Inertia::render('Support/Help', [
            'section' => 'help',
        ]);
    }

    public function faq(): Response
    {
        return Inertia::render('Support/Help', [
            'section' => 'faq',
        ]);
    }

    public function safety(): Response
    {
        return Inertia::render('Support/Help', [
            'section' => 'safety',
        ]);
    }

    public function about(): Response
    {
        return Inertia::render('Support/Help', [
            'section' => 'about',
        ]);
    }
}
