export function getTelegramWebApp() {
  return window?.Telegram?.WebApp || null;
}

export function initTelegramMiniApp() {
  const tg = getTelegramWebApp();
  try {
    tg?.ready?.();
    tg?.expand?.();
    tg?.disableVerticalSwipes?.();
  } catch {}
  return tg;
}

export function getThemeColors() {
  const tg = getTelegramWebApp();
  const theme = tg?.themeParams || {};
  return {
    bg: theme.bg_color || "#020617",
    text: theme.text_color || "#e2e8f0",
    hint: theme.hint_color || "#94a3b8",
    button: theme.button_color || "#6366f1",
    buttonText: theme.button_text_color || "#ffffff",
    secondaryBg: theme.secondary_bg_color || "#0f172a",
  };
}

export function haptic(type = "light") {
  const tg = getTelegramWebApp();
  const h = tg?.HapticFeedback;
  if (!h) return;
  try {
    if (["success", "warning", "error"].includes(type)) h.notificationOccurred(type);
    else h.impactOccurred(type);
  } catch {}
}
