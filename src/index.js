import "dotenv/config";
import { safeErr } from "./lib/errors.js";

process.on("unhandledRejection", (err) => {
  console.error("[process] unhandledRejection", { err: safeErr(err) });
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("[process] uncaughtException", { err: safeErr(err) });
  process.exit(1);
});

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function boot() {
  try {
    console.log("[boot] start");
    const { cfg } = await import("./lib/config.js");
    const { createBotProfile } = await import("./lib/botProfile.js");
    const { startServer } = await import("./server.js");
    const { createBot } = await import("./bot.js");
    console.log("[boot] config loaded", {
      TELEGRAM_BOT_TOKEN: Boolean(cfg.TELEGRAM_BOT_TOKEN),
      PORT: Boolean(cfg.PORT),
      WEBAPP_URL: Boolean(cfg.WEBAPP_URL),
      PUBLIC_BASE_URL: Boolean(cfg.PUBLIC_BASE_URL),
    });

    if (!cfg.TELEGRAM_BOT_TOKEN) {
      console.error("TELEGRAM_BOT_TOKEN is required. Add it to your environment and redeploy.");
      process.exit(1);
    }

    const botProfile = createBotProfile(cfg);
    console.log("[boot] bot profile ready", { loaded: Boolean(botProfile) });

    await startServer(cfg);

    const bot = createBot(cfg, botProfile);
    await bot.init();

    try {
      await bot.api.deleteWebhook({ drop_pending_updates: true });
      console.log("[bot] webhook cleared", { droppedPendingUpdates: true });
    } catch (err) {
      console.error("[bot] deleteWebhook failed", { err: safeErr(err) });
    }

    try {
      await bot.api.setMyCommands([
        { command: "start", description: "Open CookMyBots Chess" },
        { command: "help", description: "How to play and launch the app" }
      ]);
    } catch (err) {
      console.error("[bot] setMyCommands failed", { err: safeErr(err) });
    }

    const backoffSteps = [2000, 5000, 10000, 20000];
    let attempt = 0;

    while (true) {
      try {
        console.log("[bot] polling start", { attempt: attempt + 1 });
        await bot.start({
          drop_pending_updates: true,
          onStart: () => {
            console.log("[bot] polling started");
          },
        });
        break;
      } catch (err) {
        const message = safeErr(err);
        const wait = backoffSteps[Math.min(attempt, backoffSteps.length - 1)];
        console.error("[bot] polling failure", { err: message, waitMs: wait });
        if (!String(message).includes("409")) {
          throw err;
        }
        attempt += 1;
        await sleep(wait);
      }
    }
  } catch (err) {
    console.error("[boot] failed", { err: safeErr(err) });
    process.exit(1);
  }
}

boot();
