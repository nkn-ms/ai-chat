import { Agent } from "@mastra/core/agent";
import { characters } from "@/data/characters";

// キャラクターごとにエージェントを作成
const agents = new Map<string, Agent>();

characters.forEach((character) => {
  const agent = new Agent({
    id: character.id,
    name: character.name,
    instructions: character.systemPrompt,
    model: "anthropic/claude-3-haiku-20240307",
  });
  agents.set(character.id, agent);
});

// キャラクターIDからエージェントを取得
export function getAgentByCharacterId(characterId: string): Agent | undefined {
  return agents.get(characterId);
}

export { agents };
