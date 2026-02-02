import Link from "next/link";

interface HeaderProps {
  title?: string;
  showBackButton?: boolean;
}

export function Header({ title = "AI Chat Bot", showBackButton }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-[var(--background)] border-b border-[var(--border)] px-4 py-3">
      <div className="max-w-4xl mx-auto flex items-center gap-3">
        {showBackButton && (
          <Link
            href="/"
            className="p-2 rounded-lg hover:bg-[var(--secondary)] transition-colors"
            aria-label="戻る"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
        )}
        <h1 className="text-lg font-bold">{title}</h1>
      </div>
    </header>
  );
}
