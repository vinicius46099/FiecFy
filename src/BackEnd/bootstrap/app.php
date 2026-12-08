<?php

use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Força qualquer erro nas rotas api/* a ser renderizado como JSON
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*'),
        );

        // Personaliza o JSON para rotas ou registros não encontrados (404)
        $exceptions->render(function (NotFoundHttpException $e, Request $request) {
            if ($request->is('api/*')) {
                return response()->json([
                    'message' => 'Recurso não encontrado.',
                    'status' => 404,
                ], 404);
            }

            return null;
        });

        // Padroniza erros internos inesperados (500) sem expor stack trace em produção
        $exceptions->render(function (\Throwable $e, Request $request) {
            if (
                $request->is('api/*') &&
                !($e instanceof ValidationException) &&
                !($e instanceof AuthenticationException) &&
                !($e instanceof NotFoundHttpException)
            ) {
                return response()->json([
                    'message' => config('app.debug') ? $e->getMessage() : 'Erro interno no servidor.',
                    'status' => 500,
                ], 500);
            }

            return null;
        });
    })->create();
