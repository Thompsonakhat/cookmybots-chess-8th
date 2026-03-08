export default function registerHelp(bot) {
  bot.command("help", async (ctx) => {
    await ctx.reply(
      "Use /start to open CookMyBots Chess. Inside the Mini App, tap a piece to see legal moves, tap a highlighted square to move, use Undo to step back, and New Game to restart. The game supports castling, en passant, promotion, check, checkmate, and stalemate."
    );
  });
}
