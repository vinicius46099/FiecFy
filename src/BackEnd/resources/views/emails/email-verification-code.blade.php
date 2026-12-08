<x-mail::message>
# Confirme seu e-mail

Olá, {{ $name }}!

Use este código para confirmar seu endereço de e-mail:

<x-mail::panel>
{{ $code }}
</x-mail::panel>

O código expira em **15 minutos**. Se você não criou uma conta no AIRPLL, ignore esta mensagem.

Obrigado,<br>
Equipe AIRPLL
</x-mail::message>
