import Link from "next/link";
import type { ReactNode } from "react";

type ScreenProps = {
  /** Heading shown at the top of the screen. */
  title: string;
  /** Where the back arrow goes. Leave out on the home screen. */
  backHref?: string;
  /** Text for the back link, e.g. "Back" or "वापस". */
  backLabel?: string;
  /** Optional controls on the right of the header (e.g. language toggle). */
  headerRight?: ReactNode;
  children: ReactNode;
};

/**
 * The frame for every screen: a phone-width column with a clear header,
 * a single heading and generous spacing. On a laptop it stays phone-sized
 * and centred, so it looks the same as on a phone.
 */
export default function Screen({
  title,
  backHref,
  backLabel = "Back",
  headerRight,
  children,
}: ScreenProps) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-10 pt-4">
      <header className="mb-6 flex min-h-12 items-center justify-between gap-3">
        {backHref ? (
          <Link
            href={backHref}
            className="-ml-2 flex min-h-12 items-center gap-1 rounded-xl px-2 text-lg font-semibold text-blue-800"
          >
            <span aria-hidden="true">←</span> {backLabel}
          </Link>
        ) : (
          <span className="text-lg font-bold text-blue-800">Scam Saathi</span>
        )}
        {headerRight}
      </header>

      <h1 className="mb-6 text-3xl font-bold leading-tight">{title}</h1>

      <main className="flex flex-1 flex-col gap-4">{children}</main>
    </div>
  );
}
