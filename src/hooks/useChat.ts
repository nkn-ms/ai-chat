"use client";

import { useState, useCallback } from "react";
import { Message, ChatRequest } from "@/types";

interface UseChatOptions {
  characterId: string;
}

interface UseChatReturn {
  messages: Message[];
  isLoading: boolean;
  streamingContent: string;
  error: string | null;
  sendMessage: (content: string) => Promise<void>;
  clearMessages: () => void;
}

export function useChat({ characterId }: UseChatOptions): UseChatReturn {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return;

      setError(null);
      setIsLoading(true);
      setStreamingContent("");

      // ユーザーメッセージを追加
      const userMessage: Message = { role: "user", content };
      setMessages((prev) => [...prev, userMessage]);

      try {
        const request: ChatRequest = {
          characterId,
          message: content,
          history: messages,
        };

        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(request),
        });

        if (!response.ok) {
          if (response.status === 429) {
            const errorData = await response.json();
            throw new Error(errorData.message || "レート制限に達しました。しばらく待ってからお試しください。");
          }
          throw new Error("チャットの送信に失敗しました");
        }

        if (!response.body) {
          throw new Error("レスポンスボディがありません");
        }

        // ストリーミングレスポンスを処理
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          fullContent += chunk;
          setStreamingContent(fullContent);
        }

        // 完了したらアシスタントメッセージを追加
        const assistantMessage: Message = {
          role: "assistant",
          content: fullContent,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setStreamingContent("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "エラーが発生しました");
        // エラー時はユーザーメッセージを削除
        setMessages((prev) => prev.slice(0, -1));
      } finally {
        setIsLoading(false);
      }
    },
    [characterId, messages, isLoading]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
    setStreamingContent("");
    setError(null);
  }, []);

  return {
    messages,
    isLoading,
    streamingContent,
    error,
    sendMessage,
    clearMessages,
  };
}
