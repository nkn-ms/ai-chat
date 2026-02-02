"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { ChatContainer } from "@/components/ChatContainer";
import { ChatInput } from "@/components/ChatInput";
import { useChat } from "@/hooks/useChat";
import { getCharacterById } from "@/data/characters";

interface ChatPageProps {
  params: Promise<{ characterId: string }>;
}

export default function ChatPage({ params }: ChatPageProps) {
  const { characterId } = use(params);
  const character = getCharacterById(characterId);

  if (!character) {
    notFound();
  }

  const { messages, isLoading, streamingContent, error, sendMessage } = useChat({
    characterId,
  });

  return (
    <div className="h-screen flex flex-col">
      <Header title={character.name} showBackButton />

      {error && (
        <div className="mx-4 mt-2 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-lg text-red-700 dark:text-red-300 text-sm">
          {error}
        </div>
      )}

      <ChatContainer
        messages={messages}
        characterName={character.name}
        isLoading={isLoading}
        streamingContent={streamingContent}
      />

      <ChatInput onSend={sendMessage} disabled={isLoading} />
    </div>
  );
}
