import Link from "next/link";

export function Nav() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 md:px-8">
        <Link href="/" className="font-display text-2xl tracking-tight text-white">
          Deccum
        </Link>
        <nav className="flex items-center gap-6 text-sm text-white/85">
          <a href="#how" className="hidden hover:text-white sm:inline">
            How it works
          </a>
          <a href="#pricing" className="hidden hover:text-white sm:inline">
            Pricing
          </a>
          <Link
            href="/planner"
            className="rounded-md bg-white/15 px-3.5 py-2 font-medium text-white backdrop-blur transition hover:bg-white/25"
          >
            Open planner
          </Link>
        </nav>
      </div>
    </header>
  );
}
