// キャラクター定義
export interface Character {
  id: string;
  name: string;
  description: string;
  avatar: string;
  systemPrompt: string;
}

// チャットメッセージ
export interface Message {
  role: "user" | "assistant";
  content: string;
}

// チャットリクエスト
export interface ChatRequest {
  characterId: string;
  message: string;
  history: Message[];
}

// キャラクター一覧レスポンス
export interface CharactersResponse {
  characters: Omit<Character, "systemPrompt">[];
}
