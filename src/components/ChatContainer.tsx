"use client";

import { useRef, useEffect } from "react";
import { Message } from "@/types";
import { ChatMessage } from "./ChatMessage";

interface ChatContainerProps {
  messages: Message[];
  characterName: string;
  isLoading?: boolean;
  streamingContent?: string;
}

export function ChatContainer({
  messages,
  characterName,
  isLoading,
  streamingContent,
}: ChatContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // 新しいメッセージが追加されたら自動スクロール
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, streamingContent]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      <div className="max-w-4xl mx-auto space-y-4">
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-12 text-[var(--foreground)]/50">
            <p className="text-lg font-medium mb-2">
              {characterName}とチャットを始めましょう！
            </p>
            <p className="text-sm">メッセージを入力してください</p>
          </div>
        )}

        {messages.map((message, index) => (
          <ChatMessage
            key={index}
            message={message}
            characterName={message.role === "assistant" ? characterName : undefined}
          />
        ))}

        {/* ストリーミング中のメッセージ */}
        {streamingContent && (
          <ChatMessage
            message={{ role: "assistant", content: streamingContent }}
            characterName={characterName}
          />
        )}

        {/* ローディング表示 */}
        {isLoading && !streamingContent && (
          <div className="flex justify-start">
            <div className="bg-[var(--assistant-bubble)] border border-[var(--border)] rounded-2xl rounded-bl-sm px-4 py-3">
              <p className="text-xs font-medium text-[var(--primary)] mb-1">
                {characterName}
              </p>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-[var(--foreground)]/30 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-[var(--foreground)]/30 rounded-full animate-bounce [animation-delay:0.1s]" />
                <span className="w-2 h-2 bg-[var(--foreground)]/30 rounded-full animate-bounce [animation-delay:0.2s]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
