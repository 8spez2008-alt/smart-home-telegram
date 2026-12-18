import { timingSafeEqual } from "node:crypto";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const setupKey = process.env.TELEGRAM_SETUP_KEY;
  const suppliedKey = req.headers["x-setup-key"];

  if (!token || !chatId || !setupKey) {
    return res.status(500).json({
      error: "Telegram configuration is missing"
    });
  }

  const expected = Buffer.from(setupKey);
  const supplied = Buffer.from(
    typeof suppliedKey === "string" ? suppliedKey : ""
  );

  if (
    expected.length !== supplied.length ||
    !timingSafeEqual(expected, supplied)
  ) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { text } = req.body || {};

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Message text is required"
    });
  }

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: text.slice(0, 4096)
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      return res.status(502).json({
        error: "Telegram rejected the message"
      });
    }

    return res.status(200).json({
      success: true,
      message_id: result.result.message_id
    });
  } catch {
    return res.status(500).json({
      error: "Telegram connection failed"
    });
  }
}
