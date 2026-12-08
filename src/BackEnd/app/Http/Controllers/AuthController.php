<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Notifications\EmailVerificationCode;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(RegisterRequest $request)
    {
        $validated = $request->validated();
        $skipEmailVerification = $this->shouldSkipEmailVerification();

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'email_verified_at' => $skipEmailVerification ? now() : null,
        ]);
        $verificationSent = false;
        if (!$skipEmailVerification) {
            $verificationSent = $this->sendVerificationCode($user);
        }

        return response()->json([
            'message' => $skipEmailVerification
                ? 'Conta criada e confirmada para teste local. Você já pode entrar.'
                : 'Conta criada. Confira seu e-mail para confirmar o endereço.',
            'email' => $user->email,
            'verification_sent' => $verificationSent,
            'email_verification_required' => !$skipEmailVerification,
        ], 201);
    }

    public function login(LoginRequest $request)
    {
        if (!Auth::attempt($request->validated())) {
            return response()->json(['message' => 'Credenciais inválidas.'], 401);
        }

        /** @var User $user */
        $user = Auth::user();

        if (!$user->hasVerifiedEmail()) {
            if ($this->shouldSkipEmailVerification()) {
                $user->markEmailAsVerified();
            } else {
                Auth::logout();

                return response()->json([
                    'message' => 'Confirme seu e-mail antes de entrar. Você pode solicitar um novo código de confirmação.',
                    'email' => $user->email,
                ], 403);
            }
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'message' => 'Login realizado com sucesso!',
            'user' => new UserResource($user),
            'token' => $token,
        ]);
    }

    public function resendVerification(Request $request)
    {
        $validated = $request->validate(['email' => 'required|email']);
        $user = User::where('email', $validated['email'])->first();

        if ($user && !$user->hasVerifiedEmail()) {
            $this->sendVerificationCode($user);
        }

        return response()->json([
            'message' => 'Se esse e-mail estiver cadastrado e ainda não confirmado, enviaremos um novo código.',
        ]);
    }

    public function verifyEmailCode(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'code' => 'required|digits:6',
        ]);

        $user = User::where('email', $validated['email'])->first();
        if (!$user || $user->hasVerifiedEmail()) {
            return response()->json(['message' => 'Código inválido ou expirado. Solicite um novo código.'], 422);
        }

        if (!$user->email_verification_code
            || !$user->email_verification_code_expires_at
            || $user->email_verification_code_expires_at->isPast()
            || !Hash::check($validated['code'], $user->email_verification_code)) {
            return response()->json(['message' => 'Código inválido ou expirado. Solicite um novo código.'], 422);
        }

        $user->markEmailAsVerified();
        $user->email_verification_code = null;
        $user->email_verification_code_expires_at = null;
        $user->save();

        return response()->json(['message' => 'E-mail confirmado com sucesso.']);
    }

    public function me(Request $request)
    {
        return new UserResource($request->user());
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if ($user && $user->currentAccessToken()) {
            $user->tokens()->where('id', $user->currentAccessToken()->id)->delete();
        }

        return response()->json(['message' => 'Sessão encerrada com sucesso!']);
    }

    private function shouldSkipEmailVerification(): bool
    {
        return app()->environment('local')
            && (bool) config('services.skip_email_verification', false);
    }

    private function sendVerificationCode(User $user): bool
    {
        $code = (string) random_int(100000, 999999);
        $user->email_verification_code = Hash::make($code);
        $user->email_verification_code_expires_at = now()->addMinutes(15);
        $user->save();

        try {
            $user->notify(new EmailVerificationCode($code));
            return true;
        } catch (\Throwable $exception) {
            report($exception);
            return false;
        }
    }
}

