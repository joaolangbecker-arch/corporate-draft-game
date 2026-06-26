@echo off
echo ===================================================
echo             CORPORATE DRAFT GAME
echo ===================================================
echo.
echo Iniciando o jogo...
echo.

:: Verifica se o Node.js esta instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] O Node.js nao foi detectado no computador.
    echo Por favor, instale o Node.js em https://nodejs.org/ antes de jogar.
    echo.
    pause
    exit
)

:: Se a pasta node_modules nao existir, roda a instalacao automaticamente
if not exist node_modules (
    echo Detectada primeira execucao. Instalando dependencias...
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
echo O jogo esta rodando em segundo plano.
echo Para fechar tudo, basta fechar as janelas do terminal.
echo ===================================================
echo.
pause
exit
