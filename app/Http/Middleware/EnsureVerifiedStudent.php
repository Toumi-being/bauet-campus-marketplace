<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureVerifiedStudent
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login')
                ->with('warning', 'Please sign in with your verified BAUET student account.');
        }

        if ($user->status === 'suspended') {
            $reason = $user->suspended_reason ?: 'Policy violation reported by campus moderation.';
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return redirect()->route('login')
                ->with('error', "Your account has been suspended. Reason: {$reason}");
        }

        if (! $user->isAdmin() && ! $user->is_verified) {
            return redirect()->route('verification.notice')
                ->with('warning', 'Please verify your @bauet.ac.bd email address to access the marketplace.');
        }

        return $next($request);
    }
}
