export default function handler(req, res) {
  res.status(200).json({
    status: "ok",
    project: "smart-home-telegram",
    message: "Telegram bot project is running"
  });
}
