<?php

namespace App\Support;

class Artista
{
    public string $nome;
    public string $estilo;
    public int $ouvintesMensais;

    public function __construct(string $nome, string $estilo, int $ouvintesMensais = 0)
    {
        $this->nome = $nome;
        $this->estilo = $estilo;
        $this->ouvintesMensais = $ouvintesMensais;
    }

    public function isFamoso(): bool
    {
        return $this->ouvintesMensais > 1000000;
    }
}
