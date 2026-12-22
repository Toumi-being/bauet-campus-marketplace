<?php

use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsureVerifiedStudent;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');

        $middleware->web(append: [
            HandleInertiaRequests::class,
        ]);

        $middleware->alias([
            'verified.student' => EnsureVerifiedStudent::class,
            'admin' => EnsureAdmin::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        $exceptions->respond(function (Response $response, Throwable $exception, Request $request) {
            $status = $response->getStatusCode();
            $handledStatuses = [400, 403, 404, 409, 413, 429, 500];

            if (in_array($status, $handledStatuses, true) && ! $request->is('api/*')) {
                if ($status === 500 && config('app.debug')) {
                    return $response;
                }

                $message = $status === 500
                    ? 'An unexpected server error occurred. Our team has logged the issue.'
                    : ($exception->getMessage() ?: null);

                return Inertia::render('Errors/ErrorPage', [
                    'status' => $status,
                    'message' => $message,
                ])->toResponse($request)->setStatusCode($status);
            }

            return $response;
        });
    })->create();
