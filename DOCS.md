CookMyBots Chess is a Telegram Mini App chess game for local two-player pass-and-play on the same device.

Public commands:
1) /start
Starts the bot, explains the app, and shows a button to open the Mini App.
Arguments: none.

2) /help
Explains how to launch and use the chess game.
Arguments: none.

Setup:
1) Copy .env.sample to .env.
2) Set TELEGRAM_BOT_TOKEN.
3) Optionally set WEBAPP_URL or PUBLIC_BASE_URL.
4) Run npm run build.
5) Run npm start.

Environment variables:
1) TELEGRAM_BOT_TOKEN
Telegram bot token. Required for the bot to run.

2) PORT
HTTP port for the single Node.js service. Defaults to 4000.

3) WEBAPP_URL
Optional full Mini App URL. If missing, the app falls back to RENDER_EXTERNAL_URL, PUBLIC_BASE_URL, or localhost.

4) PUBLIC_BASE_URL
Optional base URL used to construct the Mini App URL when WEBAPP_URL is not set.

Telegram bot setup:
1) Create a bot with BotFather.
2) Set the Web App button via this project commands.
3) Deploy the service so /app is publicly reachable.
4) If needed, use BotFather menu button or commands to point users to the Mini App.

Mini App launch configuration:
The app is served at /app by the same Node.js process that runs the bot. The bot automatically builds a launch button from WEBAPP_URL or the service base URL.

Deployment:
1) Deploy as a Node.js web service.
2) Ensure build runs npm run build.
3) Ensure start runs npm start.
4) Set TELEGRAM_BOT_TOKEN.
5) Optionally set WEBAPP_URL if your deploy platform does not provide a public base URL env.
