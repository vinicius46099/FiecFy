<?php

// Laravel's current session handlers predate the new methods announced by
// PHP 8.6. Add forward-compatible implementations when the dependency version
// does not provide them yet. This script is safe to run more than once.
$directory = dirname(__DIR__) . '/vendor/laravel/framework/src/Illuminate/Session';
$handlers = [
    'ArraySessionHandler.php',
    'CacheBasedSessionHandler.php',
    'CookieSessionHandler.php',
    'DatabaseSessionHandler.php',
    'FileSessionHandler.php',
    'NullSessionHandler.php',
];

$methods = [
    'create_sid' => <<<'PHP'
    public function create_sid(): string
    {
        return bin2hex(random_bytes(16));
    }

PHP,
    'validateId' => <<<'PHP'
    public function validateId(string $id): bool
    {
        return $this->read($id) !== '';
    }

PHP,
    'updateTimestamp' => <<<'PHP'
    public function updateTimestamp(string $id, string $data): bool
    {
        return $this->write($id, $data);
    }

PHP,
];

foreach ($handlers as $handler) {
    $path = $directory . '/' . $handler;
    $contents = file_get_contents($path);

    if ($contents === false) {
        throw new RuntimeException("Could not read Laravel session handler: {$path}");
    }

    $changed = false;

    foreach ($methods as $method => $implementation) {
        if (preg_match('/function\s+' . preg_quote($method, '/') . '\s*\(/', $contents)) {
            continue;
        }

        $updated = preg_replace('/(?m)^    public function open\(/', $implementation . '    public function open(', $contents, 1, $count);
        if ($count !== 1 || $updated === null) {
            throw new RuntimeException("Could not patch {$method}() into {$path}");
        }

        $contents = $updated;
        $changed = true;
    }

    if ($changed && file_put_contents($path, $contents) === false) {
        throw new RuntimeException("Could not update Laravel session handler: {$path}");
    }
}
