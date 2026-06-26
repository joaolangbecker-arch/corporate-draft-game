@echo off
:: Configura codificação de texto para UTF-8 para exibir acentos corretamente
chcp 65001 > nul
echo ===================================================
echo             CORPORATE DRAFT GAME
echo ===================================================
echo.
echo Iniciando o jogo...
echo.

:: Verifica se o Node.js está instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] O Node.js não foi detectado no computador.
    echo Por favor, instale o Node.js em https://nodejs.org/ antes de jogar.
    echo.
    pause
    exit
)

:: Se a pasta node_modules não existir, roda a instalação automaticamente
if not exist node_modules (
    echo Detectada primeira execução. Instalando dependências...
    echo Isso pode levar cerca de 1 minuto. Por favor, aguarde.
    echo.
    call npm install
)

echo.
echo Iniciando o servidor de jogo e o cliente Vite...
echo.

:: Inicia o processo npm run play em segundo plano
start cmd /c "npm run play"

:: Aguarda 5 segundos para o servidor subir
timeout /t 5 > nul

echo Abrindo o jogo no navegador...
start http://localhost:5173

echo ===================================================
echo O jogo está rodando em segundo plano.
echo Para fechar tudo, basta fechar as janelas do terminal.
echo ===================================================
echo.
pause
exit
