import { InlineKeyboard } from "grammy";

export default function registerStart(bot, cfg) {
  bot.command("start", async (ctx) => {
    const keyboard = new InlineKeyboard().webApp("Open Chess Mini App", cfg.WEBAPP_URL || `${cfg.PUBLIC_BASE_URL || ""}/app`);
    const urlReady = Boolean(cfg.WEBAPP_URL);
    const text = urlReady
      ? "Welcome to CookMyBots Chess. Play polished local two-player chess with full legal rules, move history, undo, captures, and game-over detection. Tap below to open the Mini App."
      : "Welcome to CookMyBots Chess. The bot is running, but the Mini App URL is not configured yet. Set WEBAPP_URL or deploy with a public base URL, then use /start again.";

    await ctx.reply(text, {
      reply_markup: urlReady ? keyboard : undefined,
    });
  });
}
