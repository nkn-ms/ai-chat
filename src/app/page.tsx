import { Header } from "@/components/Header";
import { CharacterCard } from "@/components/CharacterCard";
import { getCharactersForClient } from "@/data/characters";

export default function Home() {
  const characters = getCharactersForClient();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">キャラクターを選んでチャット</h2>
            <p className="text-[var(--foreground)]/70">
              好きなキャラクターを選んで会話を楽しもう！
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {characters.map((character) => (
              <CharacterCard
                key={character.id}
                id={character.id}
                name={character.name}
                description={character.description}
                avatar={character.avatar}
              />
            ))}
          </div>
        </div>
      </main>

      <footer className="text-center py-4 text-sm text-[var(--foreground)]/50">
        AI Chat Bot - Powered by Claude
      </footer>
    </div>
  );
}
