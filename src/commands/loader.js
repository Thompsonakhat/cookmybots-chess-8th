import registerStart from "./start.js";
import registerHelp from "./help.js";

export function registerCommands(bot, cfg) {
  registerStart(bot, cfg);
  registerHelp(bot, cfg);
}
