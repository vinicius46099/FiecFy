$ErrorActionPreference = 'Stop'

# Use the PHP version currently selected in PATH (for example, the PHP updated
# through Laragon) instead of a version-specific installation directory.
$phpCommand = Get-Command php -ErrorAction Stop
$phpExe = $phpCommand.Source
$phpVersion = (& $phpExe -r 'echo PHP_VERSION;').Trim()
if ($LASTEXITCODE -ne 0) {
    throw "Não foi possível iniciar o PHP encontrado em $phpExe."
}

$requiredExtensions = @('curl', 'mbstring', 'openssl', 'pdo_mysql')
$loadedExtensions = @(& $phpExe -m | ForEach-Object { $_.Trim().ToLowerInvariant() })
$missingExtensions = @($requiredExtensions | Where-Object { $_ -notin $loadedExtensions })
if ($missingExtensions.Count -gt 0) {
    throw "PHP $phpVersion ($phpExe) está sem as extensões: $($missingExtensions -join ', '). Habilite-as no php.ini dessa instalação."
}

Write-Host "Iniciando API com PHP $phpVersion ($phpExe) em http://127.0.0.1:8000"
Set-Location -LiteralPath $PSScriptRoot
& $phpExe -d error_reporting=8191 -d display_errors=0 -S 127.0.0.1:8000 -t public public/index.php
exit $LASTEXITCODE
