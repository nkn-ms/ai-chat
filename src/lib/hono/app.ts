import { Hono } from "hono";
import { streamText } from "hono/streaming";
import { getCharactersForClient, getCharacterById } from "@/data/characters";
import { getAgentByCharacterId } from "@/lib/mastra";
import { ChatRequest, CharactersResponse } from "@/types";
import { rateLimitMiddleware } from "./rateLimit";

const app = new Hono().basePath("/api");

// GET /api/characters - キャラクター一覧を取得
app.get("/characters", (c) => {
  const response: CharactersResponse = {
    characters: getCharactersForClient(),
  };
  return c.json(response);
});

// POST /api/chat - チャットメッセージを送信（レート制限あり）
app.post("/chat", rateLimitMiddleware, async (c) => {
  const body = await c.req.json<ChatRequest>();
  const { characterId, message, history } = body;

  // キャラクターの存在確認
  const character = getCharacterById(characterId);
  if (!character) {
    return c.json({ error: "Character not found" }, 404);
  }

  // エージェントの取得
  const agent = getAgentByCharacterId(characterId);
  if (!agent) {
    return c.json({ error: "Agent not found" }, 500);
  }

  // 履歴と新しいメッセージを結合してプロンプトを構築
  const conversationHistory = history
    .map((msg) => `${msg.role === "user" ? "ユーザー" : "アシスタント"}: ${msg.content}`)
    .join("\n");

  const prompt = conversationHistory
    ? `${conversationHistory}\nユーザー: ${message}`
    : message;

  // ストリーミングレスポンス
  return streamText(c, async (stream) => {
    try {
      const response = await agent.stream(prompt);

      for await (const chunk of response.textStream) {
        await stream.write(chunk);
      }
    } catch (error) {
      console.error("Chat error:", error);
      await stream.write("\n\n[エラーが発生しました。もう一度お試しください。]");
    }
  });
});

// ヘルスチェック
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

export default app;
