<?php

namespace App\Support;

class FaixaMusical
{
    public string $titulo;
    public string $artista;
    public string $estilo;

    public function __construct(string $tituloDesejado, string $artistaDesejado, string $estiloDesejado = 'Não informado')
    {
        $this->titulo = $tituloDesejado;
        $this->artista = $artistaDesejado;
        $this->estilo = $estiloDesejado;
    }

    public function getDetalhes(): string
    {
        return $this->titulo . ' - ' . $this->artista;
    }
}
