export function createBotProfile(cfg) {
  const appUrlReady = Boolean(cfg.WEBAPP_URL);
  return [
    "CookMyBots Chess is a Telegram Mini App for polished local two-player chess on one device.",
    "Public commands: /start opens the welcome flow and app button, /help explains how to launch and play.",
    "Rules: gameplay happens in the Mini App, standard chess rules are enforced there, and the bot is mainly the launcher and guide.",
    `Mini App URL configured: ${appUrlReady}`,
  ].join(" ");
}
