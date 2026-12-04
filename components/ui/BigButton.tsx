import Link from "next/link";
import type { ReactNode } from "react";

export type BigButtonVariant = "primary" | "danger" | "safe" | "plain";

type Common = {
  /** Main label, short and plain (e.g. "Is this a scam?"). */
  label: string;
  /** Optional emoji or icon shown before the label. */
  icon?: ReactNode;
  /** Optional smaller line under the label. */
  hint?: string;
  variant?: BigButtonVariant;
};

type AsLink = Common & {
  /** Page link ("/check") or phone link ("tel:1930"). */
  href: string;
  onClick?: never;
  disabled?: never;
};

type AsButton = Common & {
  href?: never;
  onClick: () => void;
  disabled?: boolean;
};

export type BigButtonProps = AsLink | AsButton;

// Colour is never the only signal: every button also has an icon and text.
const variants: Record<BigButtonVariant, string> = {
  primary: "bg-blue-800 text-white hover:bg-blue-900 active:bg-blue-950",
  danger: "bg-red-700 text-white hover:bg-red-800 active:bg-red-900",
  safe: "bg-green-700 text-white hover:bg-green-800 active:bg-green-900",
  plain:
    "bg-white text-foreground border-2 border-line hover:bg-stone-50 active:bg-stone-100",
};

const base =
  "flex w-full min-h-20 items-center gap-4 rounded-2xl px-5 py-4 text-left " +
  "shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function Content({ icon, label, hint }: Common) {
  return (
    <>
      {icon && (
        <span aria-hidden="true" className="shrink-0 text-4xl leading-none">
          {icon}
        </span>
      )}
      <span className="flex flex-col">
        <span className="text-xl font-bold leading-snug">{label}</span>
        {hint && <span className="text-base opacity-90">{hint}</span>}
      </span>
    </>
  );
}

/**
 * A large, easy-to-tap button for older users (at least 80px tall,
 * full width). Renders a link when given `href`, otherwise a button.
 */
export default function BigButton(props: BigButtonProps) {
  const className = `${base} ${variants[props.variant ?? "primary"]}`;
  const content = (
    <Content icon={props.icon} label={props.label} hint={props.hint} />
  );

  if (props.href !== undefined) {
    // Phone and external links must be plain anchors, not client-side routes.
    const isPageLink = props.href.startsWith("/");
    return isPageLink ? (
      <Link href={props.href} className={className}>
        {content}
      </Link>
    ) : (
      <a href={props.href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      className={className}
    >
      {content}
    </button>
  );
}
