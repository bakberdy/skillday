/**
 * Sends a notification to the admin Telegram chat. Does nothing unless both
 * TELEGRAM_BOT_TOKEN and TELEGRAM_ADMIN_CHAT_ID are set, and never throws, so
 * a Telegram outage cannot break the main flow.
 */
export async function notifyAdmin(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if (!token || !chatId) return;

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    // Notifications are best effort.
  }
}
