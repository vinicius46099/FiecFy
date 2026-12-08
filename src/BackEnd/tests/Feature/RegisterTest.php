<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\EmailVerificationCode;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RegisterTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_user_and_sends_verification_code(): void
    {
        Notification::fake();

        $response = $this->postJson('/api/register', [
            'name' => 'Teste da API',
            'email' => 'cadastro@example.test',
            'password' => 'senha-segura-123',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('email', 'cadastro@example.test')
            ->assertJsonPath('verification_sent', true);

        $user = User::where('email', 'cadastro@example.test')->firstOrFail();
        $this->assertNotSame('senha-segura-123', $user->password);

        $sentCode = null;
        Notification::assertSentTo($user, EmailVerificationCode::class, function (EmailVerificationCode $notification) use ($user, &$sentCode) {
            $sentCode = $notification->code;
            $mailMessage = $notification->toMail($user);

            $this->assertSame('Código de confirmação do AIRPLL', $mailMessage->subject);
            $this->assertStringContainsString('Confirme seu e-mail', $mailMessage->render());
            $this->assertStringContainsString($sentCode, $mailMessage->render());

            return true;
        });

        $this->assertMatchesRegularExpression('/^\d{6}$/', $sentCode);
        $this->assertNotSame($sentCode, $user->email_verification_code);

        $this->postJson('/api/email/verify-code', [
            'email' => $user->email,
            'code' => $sentCode,
        ])->assertOk()->assertJsonPath('message', 'E-mail confirmado com sucesso.');

        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->assertNull($user->fresh()->email_verification_code);
    }

    public function test_registration_rejects_invalid_input(): void
    {
        $this->postJson('/api/register', [
            'name' => '',
            'email' => 'not-an-email',
            'password' => '123',
        ])->assertUnprocessable();

        $this->assertDatabaseCount('users', 0);
    }
}
