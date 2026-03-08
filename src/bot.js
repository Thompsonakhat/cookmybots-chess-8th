import { Bot } from "grammy";
import { registerCommands } from "./commands/loader.js";
import { safeErr } from "./lib/errors.js";

export function createBot(cfg, botProfile) {
  const bot = new Bot(cfg.TELEGRAM_BOT_TOKEN);

  registerCommands(bot, cfg);

  bot.catch((err) => {
    console.error("[bot] update failure", { err: safeErr(err.error), profileLoaded: Boolean(botProfile) });
  });

  return bot;
}
