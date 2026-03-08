# CookMyBots Chess

A production-ready Telegram Mini App chess game built with grammY, Express, React, Vite, TailwindCSS, and chess.js.

## Features
- Telegram bot with /start and /help
- Hosted Mini App served by the same Node.js service
- Local two-player pass-and-play chess
- Full legal move validation via chess.js
- Castling, en passant, promotion, check, checkmate, stalemate
- Captured pieces, move history, undo, new game flow
- Multiple board themes and sound toggle
- Mobile-first Telegram Mini App UX

## Run locally
bash
npm install
npm run build
npm start


## Dev
bash
npm run dev:webapp
npm run dev


## Notes
- Mini App is served at /app
- Set TELEGRAM_BOT_TOKEN to enable the bot
- Set WEBAPP_URL if you want an explicit public Mini App URL
