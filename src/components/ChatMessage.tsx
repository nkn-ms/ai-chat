import { Message } from "@/types";

interface ChatMessageProps {
  message: Message;
  characterName?: string;
}

export function ChatMessage({ message, characterName }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl ${
          isUser
            ? "bg-[var(--user-bubble)] text-white rounded-br-sm"
            : "bg-[var(--assistant-bubble)] border border-[var(--border)] rounded-bl-sm"
        }`}
      >
        {!isUser && characterName && (
          <p className="text-xs font-medium text-[var(--primary)] mb-1">
            {characterName}
          </p>
        )}
        <p className="whitespace-pre-wrap break-words">{message.content}</p>
      </div>
    </div>
  );
}
