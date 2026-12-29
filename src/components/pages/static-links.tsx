import type { CSSProperties, ReactNode } from "react";

/*
 * Plain <a> stand-ins for next/link and the Button component, used only inside sections that are
 * rendered to an HTML string (src/lib/static-markup.tsx) to keep the RSC payload small.
 * next/link is a client component and cannot be rendered outside Next's own renderer.
 * The markup matches: next/link renders an <a href>, and Button renders a <Link> with these classes.
 * Internal links here do a normal navigation instead of a client-side transition; the page looks the same.
 */

export function StaticLink({
  href,
  className,
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <a href={href} className={className} style={style}>
      {children}
    </a>
  );
}

export function StaticButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "light";
  className?: string;
}) {
  const variants = {
    primary: "sc-btn-primary",
    secondary: "sc-btn-primary",
    ghost:
      "border border-line-strong bg-transparent text-ink hover:border-black/30 hover:bg-black/[0.03] dark:hover:border-white/30 dark:hover:bg-white/[0.05]",
    light: "border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/15",
  };
  const cls = `sc-btn sc-btn-base ${variants[variant]} ${className}`;
  return (
    <a href={href} className={cls}>
      {children}
    </a>
  );
}
