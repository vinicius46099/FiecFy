# fiecfy ðŸŽµ — Front-end + Back-end

Clone do Spotify. Estrutura unificada:

```
fiecfy-completo/
└── fiecfy/
    ├── src/FrontEnd/   → React + Vite + Tailwind (LP III)
    └── src/BackEnd/    → API Laravel 11 + MySQL + Sanctum (LP IV)
```

## 1. Back-end (Laravel) — porta 8000

```bash
cd fiecfy/src/BackEnd
composer install
php artisan migrate --seed   # banco "fiecfy" no MySQL (config no .env)
php artisan storage:link
php artisan serve            # http://127.0.0.1:8000
```

On Windows, run `powershell -ExecutionPolicy Bypass -File src/BackEnd/start-dev.ps1` from the project root. The script uses the PHP version available in `PATH` and checks for the required extensions before starting the API. Make sure `VITE_API_URL=http://127.0.0.1:8000/api` is set in the root `.env`, then restart Vite after changing it.

Music search uses Deezer through the Laravel backend or directly through Deezer JSONP from the React front end. The backend exposes `GET /api/deezer/destaques` and `GET /api/deezer/buscar?q=...`.

## 2. Front-end (React) — porta 5173

Na pasta `fiecfy-completo`:

```bash
npm install
npm run dev
```

A URL da API fica em `fiecfy/.env`:

```
VITE_API_URL=http://127.0.0.1:8000/api
```

## IntegraÃ§ão

| Front-end                   | Back-end                    |
| --------------------------- | --------------------------- |
| `authService.login`         | `POST /api/login`           |
| `deezerService` (destaques) | Deezer featured tracks |
| `deezerService` (busca)     | Deezer track search |

O token Sanctum retornado no login é enviado como `Bearer` por `services/api.js`.





