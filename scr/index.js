
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return Response.json({
        office: "Agentura",
        status: "online",
        message: "AI Office is running"
      });
    }

    if (url.pathname === "/telegram") {
      if (request.method !== "POST") {
        return new Response("Method not allowed", { status: 405 });
      }

      const secret = request.headers.get("X-Telegram-Bot-Api-Secret-Token");

      if (!env.TELEGRAM_WEBHOOK_SECRET || secret !== env.TELEGRAM_WEBHOOK_SECRET) {
        return new Response("Unauthorized", { status: 401 });
      }

      const update = await request.json();
      const message = update.message;

      if (!message?.chat?.id || !message?.text) {
        return new Response("OK");
      }

      const answer =
        "Привет! Я Алекс, AI-директор Agentura. Наш офис начинает работу! 🚀";

      const response = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: message.chat.id,
            text: answer
          })
        }
      );

      if (!response.ok) {
        return new Response("Telegram delivery failed", { status: 502 });
      }

      return new Response("OK");
    }

    return new Response("Not found", { status: 404 });
  }
};
