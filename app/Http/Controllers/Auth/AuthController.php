<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\VerificationToken;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public const DEPARTMENTS = ['CSE', 'EEE', 'CE', 'ME', 'ICE', 'BBA', 'ENG', 'LLB'];

    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'identifier' => ['required', 'string', 'max:190'],
            'password' => ['required', 'string'],
            'remember' => ['boolean'],
        ]);

        $identifier = trim($credentials['identifier']);
        $field = str_contains($identifier, '@') ? 'email' : 'student_id';

        $user = User::where($field, strtolower($identifier))
            ->orWhere('student_id', $identifier)
            ->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return back()->withErrors([
                'identifier' => 'Invalid BAUET email/student ID or password.',
            ])->onlyInput('identifier');
        }

        if ($user->status === 'suspended') {
            $reason = $user->suspended_reason ?: 'Policy violation';
            return back()->withErrors([
                'identifier' => "Account suspended: {$reason}",
            ])->onlyInput('identifier');
        }

        Auth::login($user, (bool) ($credentials['remember'] ?? false));
        $request->session()->regenerate();

        AuditService::log('user_login', $user->id, 'User', $user->id, 'Logged in', $request);

        if (! $user->isAdmin() && ! $user->is_verified) {
            return redirect()->route('verification.notice')
                ->with('warning', 'Please verify your @bauet.ac.bd email to unlock the marketplace.');
        }

        return redirect()->intended(route('marketplace.index'))
            ->with('success', "Welcome back, {$user->full_name}!");
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register', [
            'departments' => self::DEPARTMENTS,
        ]);
    }

    public function register(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'full_name' => ['required', 'string', 'min:3', 'max:120'],
            'email' => [
                'required',
                'string',
                'email',
                'max:190',
                'unique:users,email',
                'regex:/^[A-Za-z0-9._%+-]+@bauet\.ac\.bd$/i',
            ],
            'student_id' => ['required', 'string', 'min:5', 'max:30', 'unique:users,student_id'],
            'department' => ['required', 'string', 'in:'.implode(',', self::DEPARTMENTS)],
            'batch' => ['nullable', 'string', 'max:25'],
            'phone' => ['nullable', 'string', 'max:25'],
            'hall_or_address' => ['nullable', 'string', 'max:160'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'email.regex' => 'Only official @bauet.ac.bd student emails are permitted.',
        ]);

        [$user, $token] = DB::transaction(function () use ($validated) {
            $user = User::create([
                'full_name' => trim($validated['full_name']),
                'email' => strtolower(trim($validated['email'])),
                'student_id' => trim($validated['student_id']),
                'department' => $validated['department'],
                'batch' => $validated['batch'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'hall_or_address' => $validated['hall_or_address'] ?? null,
                'password' => Hash::make($validated['password']),
                'role' => 'student',
                'is_verified' => false,
                'status' => 'active',
            ]);

            $token = VerificationToken::create([
                'user_id' => $user->id,
                'token' => Str::random(64),
                'purpose' => 'email_verify',
                'expires_at' => now()->addHours(24),
            ]);

            return [$user, $token];
        });

        Auth::login($user);
        $request->session()->regenerate();

        AuditService::log('user_registered', $user->id, 'User', $user->id, 'New BAUET student registered', $request);

        $verifyUrl = route('verification.verify', ['token' => $token->token]);
        logger()->info("BAUET Verification Link for {$user->email}: {$verifyUrl}");

        return redirect()->route('verification.notice')
            ->with('success', 'Account created! Click the verification link sent to your @bauet.ac.bd email.')
            ->with('dev_verify_url', app()->isLocal() ? $verifyUrl : null);
    }

    public function showVerifyNotice(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if ($user->isVerifiedStudent() || $user->isAdmin()) {
            return redirect()->route('marketplace.index');
        }

        $latestToken = VerificationToken::where('user_id', $user->id)
            ->where('purpose', 'email_verify')
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        return Inertia::render('Auth/VerifyNotice', [
            'email' => $user->email,
            'devVerifyUrl' => (app()->isLocal() && $latestToken)
                ? route('verification.verify', ['token' => $latestToken->token])
                : null,
        ]);
    }

    public function resendVerification(Request $request): RedirectResponse
    {
        $user = $request->user();
        if ($user->is_verified) {
            return redirect()->route('marketplace.index');
        }

        $token = VerificationToken::create([
            'user_id' => $user->id,
            'token' => Str::random(64),
            'purpose' => 'email_verify',
            'expires_at' => now()->addHours(24),
        ]);

        $verifyUrl = route('verification.verify', ['token' => $token->token]);
        logger()->info("BAUET Resent Verification Link for {$user->email}: {$verifyUrl}");

        return back()
            ->with('success', 'A fresh verification link has been generated for your @bauet.ac.bd email.')
            ->with('dev_verify_url', app()->isLocal() ? $verifyUrl : null);
    }

    public function verifyEmail(Request $request, string $token): RedirectResponse
    {
        $record = VerificationToken::where('token', $token)
            ->where('purpose', 'email_verify')
            ->first();

        if (! $record || ! $record->isValid()) {
            return redirect()->route('login')
                ->with('error', 'This verification link is invalid or has expired. Please request a new one.');
        }

        DB::transaction(function () use ($record) {
            $record->update(['used_at' => now()]);
            $record->user->update([
                'is_verified' => true,
                'email_verified_at' => now(),
            ]);
        });

        Auth::login($record->user);
        $request->session()->regenerate();

        AuditService::log('email_verified', $record->user_id, 'User', $record->user_id, 'BAUET email verified', $request);

        return redirect()->route('marketplace.index')
            ->with('success', 'Your BAUET student email is verified! Welcome to the marketplace.');
    }

    public function logout(Request $request): RedirectResponse
    {
        $userId = auth()->id();
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($userId) {
            AuditService::log('user_logout', $userId, 'User', $userId, 'Logged out', $request);
        }

        return redirect()->route('login')->with('info', 'You have been signed out safely.');
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Auth/ForgotPassword');
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'identifier' => ['required', 'string', 'max:190'],
        ]);

        $identifier = trim($validated['identifier']);
        $field = str_contains($identifier, '@') ? 'email' : 'student_id';

        $user = User::where($field, strtolower($identifier))
            ->orWhere('student_id', $identifier)
            ->first();

        if (! $user) {
            return back()->withErrors([
                'identifier' => 'No BAUET account found with that email or Student ID.',
            ]);
        }

        $token = VerificationToken::create([
            'user_id' => $user->id,
            'token' => Str::random(64),
            'purpose' => 'password_reset',
            'expires_at' => now()->addHour(),
        ]);

        $resetUrl = route('password.reset', ['token' => $token->token]);
        logger()->info("BAUET Password Reset Link for {$user->email}: {$resetUrl}");
        AuditService::log('password_reset_requested', $user->id, 'User', $user->id, $user->email, $request);

        return back()
            ->with('success', 'Password reset link generated! Use the link below to set a new password.')
            ->with('dev_verify_url', $resetUrl);
    }

    public function showResetPassword(string $token): Response|RedirectResponse
    {
        $record = VerificationToken::where('token', $token)
            ->where('purpose', 'password_reset')
            ->first();

        if (! $record || ! $record->isValid()) {
            return redirect()->route('password.request')
                ->with('error', 'This password reset link is invalid or has expired. Please request a new one.');
        }

        return Inertia::render('Auth/ResetPassword', [
            'token' => $token,
            'email' => $record->user?->email,
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $record = VerificationToken::where('token', $validated['token'])
            ->where('purpose', 'password_reset')
            ->first();

        if (! $record || ! $record->isValid()) {
            return redirect()->route('password.request')
                ->with('error', 'This password reset link has expired. Please request a new one.');
        }

        DB::transaction(function () use ($record, $validated) {
            $record->update(['used_at' => now()]);
            $record->user->update([
                'password' => Hash::make($validated['password']),
            ]);
        });

        AuditService::log('password_reset_completed', $record->user_id, 'User', $record->user_id, 'Password updated', $request);

        return redirect()->route('login')
            ->with('success', 'Password updated successfully! You can now sign in with your new password.');
    }
}
