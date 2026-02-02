import Link from "next/link";

interface CharacterCardProps {
  id: string;
  name: string;
  description: string;
  avatar: string;
}

export function CharacterCard({
  id,
  name,
  description,
  avatar,
}: CharacterCardProps) {
  return (
    <Link
      href={`/chat/${id}`}
      className="block p-4 rounded-xl bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-[var(--primary)] flex items-center justify-center text-white text-2xl font-bold shrink-0">
          {name.charAt(0)}
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold truncate">{name}</h2>
          <p className="text-sm text-[var(--foreground)]/70 line-clamp-2">
            {description}
          </p>
        </div>
      </div>
    </Link>
  );
}
