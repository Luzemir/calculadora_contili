# Exija privilégios de administrador
# Se não for admin, tente reiniciar o script como admin
if (-NOT ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")) {
    $arguments = "& '" + $myinvocation.mycommand.definition + "'"
    Start-Process powershell -Verb runAs -ArgumentList $arguments
    Break
}

$certName = "CONTILI_Internal"
$secPassword = Read-Host -Prompt "Digite a senha do certificado" -AsSecureString
$certPath = Join-Path $PSScriptRoot "build\certificate.pfx"

# Cria o diretório build se não existir
if (-not (Test-Path "build")) {
    New-Item -ItemType Directory -Path "build"
}

Write-Host "Gerando certificado autoassinado para: $certName..." -ForegroundColor Cyan

# Gera o certificado
$cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=$certName" -FriendlyName "Certificado Interno CONTILI" -NotAfter (Get-Date).AddYears(5)

$cert | Export-PfxCertificate -FilePath $certPath -Password $secPassword

Write-Host "Certificado gerado com sucesso em: $certPath" -ForegroundColor Green
Write-Host "IMPORTANTE: Para o Windows confiar neste app, você deve instalar este arquivo pfx em 'Autoridades de Certificação Raiz Confiáveis' (Computador Local)." -ForegroundColor Yellow
