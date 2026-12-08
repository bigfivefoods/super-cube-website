"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/components/LocaleProvider";
import { constructs, facePosition, type ConstructId } from "@/lib/content";
import { faceI18n, type I18nKey } from "@/lib/i18n";

const color = Object.fromEntries(constructs.map((c) => [c.id, c.color])) as Record<ConstructId, string>;

const positionKey: Record<"top" | "bottom" | "side", I18nKey> = {
  top: "model.top",
  bottom: "model.bottom",
  side: "model.side",
};

/**
 * Static isometric Super-Cube®: Choices on top, with Physical (left) and
 * Mental (front) facing the viewer, the same resting view as the 3D cube.
 */
export function MiniCube({ className = "", label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d="M60 8 106 34 60 60 14 34Z" fill={color.choices} />
      <path d="M14 34 60 60v52L14 86Z" fill={color.physical} />
      <path d="M60 60 106 34v52l-46 26Z" fill={color.mental} />
      <path d="M14 34 60 60v52L14 86Z" fill="#000" opacity="0.06" />
      <path d="M60 60 106 34v52l-46 26Z" fill="#000" opacity="0.16" />
      <path d="M60 8 106 34 60 60 14 34Z" fill="#fff" opacity="0.06" />
      <g fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" opacity="0.92">
        <path d="M60 8 106 34v52l-46 26-46-26V34Z" />
        <path d="M14 34 60 60l46-26M60 60v52" />
      </g>
    </svg>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden className={`rtl:-scale-x-100 ${className}`}>
      <path d="M3 8h9.5M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useFaceLabels() {
  const { t } = useLocale();
  return constructs.map((c) => ({
    id: c.id,
    color: c.color,
    name: t(faceI18n[c.id] || "face.choices"),
    position: t(positionKey[facePosition[c.id]]),
    skills: t(`skills.${c.id}` as I18nKey),
  }));
}

/** Six faces: colour, cube position and the one-line skill list. */
export function FaceList({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) {
  const faces = useFaceLabels();
  const { L } = useLocale();
  return (
    <ul className={compact ? "grid gap-1" : "grid gap-0.5"}>
      {faces.map((f) => (
        <li key={f.id}>
          <Link
            href={L(`/constructs#${f.id}`)}
            onClick={onNavigate}
            className={`model-face group grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-3.5 rounded-xl transition-colors hover:bg-surface ${
              compact ? "-mx-2 px-2 py-2" : "px-3 py-2"
            }`}
          >
            {/* The face's own icon (the same art as the six-faces page), not a plain colour square. */}
            <Image
              src={`/images/constructs/${f.id}-icon.png`}
              alt=""
              width={36}
              height={36}
              sizes="36px"
              className="h-9 w-9 object-contain"
              style={{ height: 36, width: 36 }}
              aria-hidden
            />
            <span className="min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="text-[0.875rem] font-semibold tracking-tight text-ink">{f.name}</span>
                <span className="text-[0.625rem] font-semibold uppercase tracking-[0.12em] text-muted">
                  {f.position}
                </span>
              </span>
              <span
                className={`block text-[0.8125rem] leading-snug text-slate ${compact ? "" : "truncate"}`}
                title={compact ? undefined : f.skills}
              >
                {f.skills}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
