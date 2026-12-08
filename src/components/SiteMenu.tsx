"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Arrow, FaceList, MiniCube } from "@/components/ModelMenu";
import { PAID_BOOK_DETAILS } from "@/lib/book";
import { isEnglishOnlyHref } from "@/lib/i18n";
import { menuIsActive, pathIsUnder, siteBarLinks, siteMenus, type NavLink, type NavMenu, type NavSection } from "@/lib/site-nav";

/*
 * Header menus in the style of the learn.grok.com catalogue header: a row of quiet pill buttons,
 * each opening a small white panel of sub-sections (heading + links), in Super-Cube® colours.
 * Desktop: hover (mouse), click/tap, Enter/Space or ArrowDown opens; Esc closes and returns focus;
 * ArrowLeft/Right move along the bar, ArrowUp/Down through a panel's links; tabbing or clicking away closes.
 * Mobile: the same menus as an accordion inside the full-screen sheet.
 * Panels render their links on first open only, so every page's HTML stays small (the footer links them all).
 */

type Translate = (key: Parameters<ReturnType<typeof useLocale>["t"]>[0]) => string;

function linkLabel(l: NavLink, t: Translate) {
  return l.text ?? (l.i18n ? t(l.i18n) : l.href);
}

function sectionTitle(s: NavSection, t: Translate) {
  return s.text ?? (s.i18n ? t(s.i18n) : "");
}

/** One link in a panel or the mobile accordion: localised and marked English when that page stays English. */
function MenuLink({ link, className, onNavigate }: { link: NavLink; className: string; onNavigate?: () => void }) {
  const { t, L, locale } = useLocale();
  const label = linkLabel(link, t);
  if (link.external) {
    const amazon = /amazon\./i.test(link.href);
    return (
      <a
        href={link.href}
        className={className}
        onClick={onNavigate}
        {...(amazon ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {/* Brand names read left to right (with their mark) in every language */}
        <span dir={link.text ? "ltr" : undefined}>{label}</span>
        {amazon && <ExternalIcon />}
      </a>
    );
  }
  return (
    <Link
      href={L(link.href)}
      hrefLang={isEnglishOnlyHref(locale, link.href) ? "en" : undefined}
      onClick={onNavigate}
      className={className}
    >
      {label}
    </Link>
  );
}

function ExternalIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden className="ms-1.5 inline-block shrink-0 opacity-50 rtl:-scale-x-100">
      <path d="M6 3h7v7M13 3 4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Caret({ open }: { open: boolean }) {
  return <span aria-hidden className={`sc-menu__caret ${open ? "sc-menu__caret--open" : ""}`} />;
}

const panelLinkCls =
  "sc-menu__plink flex min-h-9 items-center rounded-lg px-3 py-2 text-[0.875rem] leading-5 tracking-tight text-ink transition-colors hover:bg-surface focus-visible:bg-surface";

function PanelSection({ section, onNavigate }: { section: NavSection; onNavigate: () => void }) {
  const { t } = useLocale();
  const title = sectionTitle(section, t);
  return (
    <section className="min-w-0" aria-label={title}>
      <h2 className="px-3 pb-1 pt-2 text-[0.75rem] font-medium leading-[1.125rem] text-muted" dir={section.text ? "ltr" : undefined}>
        {title}
      </h2>
      {section.faces ? (
        <div className="mt-0.5">
          <FaceList onNavigate={onNavigate} />
        </div>
      ) : (
        <ul className="grid gap-px">
          {section.links.map((l) => (
            <li key={l.href}>
              <MenuLink link={l} className={panelLinkCls} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ModelFeature({ onNavigate }: { onNavigate: () => void }) {
  const { t, L } = useLocale();
  return (
    <div className="flex flex-col rounded-xl bg-surface p-4">
      <MiniCube className="h-14 w-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.14)]" label={t("model.cubeAlt")} />
      <p className="mt-3 text-[0.9375rem] font-semibold leading-snug tracking-tight text-ink">{t("model.menuTitle")}</p>
      <p className="mt-1 text-[0.8125rem] leading-snug text-slate">{t("model.menuBlurb")}</p>
      <Link
        href={L("/learn/start")}
        onClick={onNavigate}
        className="sc-btn-primary mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 text-[0.8125rem] font-semibold tracking-tight"
      >
        {t("model.assessment")}
        <Arrow />
      </Link>
    </div>
  );
}

function BookFeature({ onNavigate }: { onNavigate: () => void }) {
  const { L } = useLocale();
  const cover = PAID_BOOK_DETAILS.cover;
  return (
    <Link
      href={L(`/book#${PAID_BOOK_DETAILS.anchor}`)}
      onClick={onNavigate}
      className="group flex items-center justify-center rounded-xl bg-surface p-4"
      aria-label="Leadership Is Learnable"
    >
      <Image
        src={cover.src}
        alt=""
        width={96}
        height={144}
        sizes="96px"
        className="h-36 w-24 rounded-[3px] object-cover shadow-[0_10px_24px_-8px_rgba(0,0,0,0.35)] transition-transform duration-200 group-hover:-translate-y-0.5"
        style={{ height: 144, width: 96 }}
      />
    </Link>
  );
}

/** Panel body: an optional feature card, then the sub-sections as columns. */
function PanelBody({ menu, onNavigate }: { menu: NavMenu; onNavigate: () => void }) {
  if (menu.feature === "model") {
    const [model, evidence, faces] = menu.sections;
    return (
      <div className="grid grid-cols-[14rem_12.5rem_24rem] gap-2">
        <ModelFeature onNavigate={onNavigate} />
        <div className="grid content-start gap-2">
          <PanelSection section={model!} onNavigate={onNavigate} />
          <PanelSection section={evidence!} onNavigate={onNavigate} />
        </div>
        <PanelSection section={faces!} onNavigate={onNavigate} />
      </div>
    );
  }
  return (
    <div className="flex gap-2">
      {menu.feature === "book" && <BookFeature onNavigate={onNavigate} />}
      {menu.sections.map((s) => (
        <div key={s.text ?? s.i18n} className="w-[13rem] min-w-0">
          <PanelSection section={s} onNavigate={onNavigate} />
        </div>
      ))}
    </div>
  );
}

/** Keeps an open panel inside the viewport (16px margin), in either reading direction. */
function useClampToViewport(ref: React.RefObject<HTMLDivElement | null>, open: boolean) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !open) return;
    el.style.translate = "";
    const r = el.getBoundingClientRect();
    const margin = 16;
    const vw = document.documentElement.clientWidth;
    let dx = 0;
    if (r.right > vw - margin) dx = vw - margin - r.right;
    if (r.left + dx < margin) dx = margin - r.left;
    if (dx) el.style.translate = `${Math.round(dx)}px 0`;
  }, [ref, open]);
}

function DesktopItem({
  menu,
  open,
  mounted,
  active,
  buttonClassName,
  onOpen,
  onClose,
  onToggleClick,
  onHoverEnter,
  onHoverLeave,
  onMoveAlongBar,
}: {
  menu: NavMenu;
  open: boolean;
  mounted: boolean;
  active: boolean;
  buttonClassName: string;
  onOpen: () => void;
  onClose: () => void;
  onToggleClick: () => void;
  onHoverEnter: () => void;
  onHoverLeave: () => void;
  onMoveAlongBar: (dir: 1 | -1) => void;
}) {
  const { t, locale } = useLocale();
  const panelRef = useRef<HTMLDivElement>(null);
  const liRef = useRef<HTMLLIElement>(null);
  useClampToViewport(panelRef, open);
  // The Model keeps its long-standing ids (tests and analytics use them).
  const buttonId = menu.id === "model" ? "model-menu-button" : `menu-button-${menu.id}`;
  const panelId = menu.id === "model" ? "model-menu" : `menu-${menu.id}`;
  const rtl = locale === "ar";

  function links() {
    return Array.from(panelRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []);
  }

  function focusLink(i: number) {
    requestAnimationFrame(() => {
      const all = links();
      if (!all.length) return;
      all[(i + all.length) % all.length]?.focus();
    });
  }

  function onButtonKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      onOpen();
      focusLink(0);
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const forward = (e.key === "ArrowRight") !== rtl;
      onMoveAlongBar(forward ? 1 : -1);
    }
  }

  function onPanelKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const all = links();
    const i = all.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusLink(i + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusLink(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusLink(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusLink(all.length - 1);
    }
  }

  function onBlur(e: FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (next && !liRef.current?.contains(next)) onClose();
  }

  return (
    <li
      ref={liRef}
      className="relative flex h-full items-center"
      onPointerEnter={(e: PointerEvent) => e.pointerType === "mouse" && onHoverEnter()}
      onPointerLeave={(e: PointerEvent) => e.pointerType === "mouse" && onHoverLeave()}
      onBlur={onBlur}
    >
      <button
        type="button"
        id={buttonId}
        data-menu-button
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggleClick}
        onKeyDown={onButtonKeyDown}
        className={buttonClassName}
        data-active={active ? "true" : undefined}
      >
        {t(menu.i18n)}
        <Caret open={open} />
      </button>
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        hidden={!open}
        onKeyDown={onPanelKeyDown}
        className="sc-menu__panel mega-panel absolute w-max top-[calc(100%-0.375rem)] z-[60] rounded-xl border border-line bg-paper p-2 text-start shadow-[0_12px_32px_rgba(0,0,0,0.08)] start-0 dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
      >
        {mounted && <PanelBody menu={menu} onNavigate={onClose} />}
      </div>
    </li>
  );
}

/**
 * Desktop bar: the five menus and the plain links (Pricing).
 * `linkClassName(active)` comes from the header so colours follow the hero (dark/light/solid).
 */
export function SiteMenuBar({
  linkClassName,
  onAnyOpenChange,
}: {
  linkClassName: (active: boolean) => string;
  onAnyOpenChange?: (open: boolean) => void;
}) {
  const { t, L, locale, basePath: pathname } = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<Record<string, true>>({});
  if (openId && !mounted[openId]) setMounted({ ...mounted, [openId]: true });
  const source = useRef<"hover" | "click" | null>(null);
  const closeTimer = useRef<number | null>(null);
  const barRef = useRef<HTMLUListElement>(null);

  // Close on navigation (render-time reset, no effect needed).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpenId(null);
  }

  const clearTimer = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const open = useCallback((id: string, how: "hover" | "click") => {
    clearTimer();
    source.current = how;
    setOpenId(id);
  }, []);

  const close = useCallback(() => {
    clearTimer();
    source.current = null;
    setOpenId(null);
  }, []);

  useEffect(() => clearTimer, []);
  useEffect(() => onAnyOpenChange?.(openId !== null), [openId, onAnyOpenChange]);

  useEffect(() => {
    if (!openId) return;
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key !== "Escape") return;
      const hadFocus = barRef.current?.contains(document.activeElement);
      const button = barRef.current?.querySelector<HTMLButtonElement>(`[aria-controls="${openId === "model" ? "model-menu" : `menu-${openId}`}"]`);
      close();
      if (hadFocus) button?.focus();
    }
    function onPointerDown(e: globalThis.PointerEvent) {
      if (!barRef.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [openId, close]);

  function moveAlongBar(from: number, dir: 1 | -1) {
    const buttons = Array.from(barRef.current?.querySelectorAll<HTMLElement>("[data-menu-button], [data-bar-link]") ?? []);
    const next = buttons[(from + dir + buttons.length) % buttons.length];
    if (openId) close();
    next?.focus();
  }

  return (
    <ul ref={barRef} className="flex h-full items-center gap-0.5">
      {siteMenus.map((menu, i) => {
        const isOpen = openId === menu.id;
        const active = menuIsActive(menu, pathname);
        return (
          <DesktopItem
            key={menu.id}
            menu={menu}
            open={isOpen}
            mounted={Boolean(mounted[menu.id])}
            active={active}
            buttonClassName={`${linkClassName(active)} gap-1.5`}
            onOpen={() => open(menu.id, "click")}
            onClose={close}
            onToggleClick={() => {
              // Hover already opened it: a click pins it open instead of closing it.
              if (isOpen && source.current === "hover") {
                source.current = "click";
                return;
              }
              if (isOpen) close();
              else open(menu.id, "click");
            }}
            onHoverEnter={() => {
              if (openId && openId !== menu.id && source.current === "click") return;
              open(menu.id, "hover");
            }}
            onHoverLeave={() => {
              if (source.current !== "hover") return;
              clearTimer();
              closeTimer.current = window.setTimeout(close, 180);
            }}
            onMoveAlongBar={(dir) => moveAlongBar(i, dir)}
          />
        );
      })}
      {siteBarLinks.map((l, j) => {
        const active = pathIsUnder(pathname, l.href);
        return (
          <li key={l.href} className="flex h-full items-center">
            <Link
              href={L(l.href)}
              hrefLang={isEnglishOnlyHref(locale, l.href) ? "en" : undefined}
              data-bar-link
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const forward = (e.key === "ArrowRight") !== (locale === "ar");
                  moveAlongBar(siteMenus.length + j, forward ? 1 : -1);
                }
              }}
              className={linkClassName(active)}
              aria-current={active ? "page" : undefined}
            >
              {l.i18n ? t(l.i18n) : l.text}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

const mobileLinkCls =
  "flex min-h-11 items-center py-2 text-[0.9375rem] leading-5 tracking-tight text-slate transition-colors hover:text-ink";

/** Mobile sheet: each menu is an accordion row; its sub-sections expand underneath. */
export function MobileMenuSections({ onNavigate }: { onNavigate: () => void }) {
  const { t, L, locale, basePath: pathname } = useLocale();
  const [expanded, setExpanded] = useState<string | null>(() => siteMenus.find((m) => menuIsActive(m, pathname))?.id ?? null);

  return (
    <ul className="border-t border-line">
      {siteMenus.map((menu) => {
        const isOpen = expanded === menu.id;
        const id = menu.id === "model" ? "mobile-model" : `mobile-menu-${menu.id}`;
        return (
          <li key={menu.id} className="border-b border-line">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={id}
              onClick={() => setExpanded(isOpen ? null : menu.id)}
              className="flex min-h-[3.25rem] w-full items-center justify-between gap-3 text-start text-[1.0625rem] font-medium tracking-tight text-ink"
            >
              <span className="flex items-center gap-3">
                {menu.id === "model" && <MiniCube className="h-6 w-6 shrink-0" />}
                {t(menu.i18n)}
              </span>
              <Caret open={isOpen} />
            </button>
            <div id={id} hidden={!isOpen} className="pb-4">
              {isOpen && (
                <div className="grid gap-4">
                  {menu.sections.map((s) => (
                    <section key={s.text ?? s.i18n} aria-label={sectionTitle(s, t)}>
                      <h2 className="text-[0.75rem] font-medium text-muted" dir={s.text ? "ltr" : undefined}>
                        {sectionTitle(s, t)}
                      </h2>
                      {s.faces ? (
                        <div className="mt-2">
                          <FaceList onNavigate={onNavigate} compact />
                        </div>
                      ) : (
                        <ul className="mt-1">
                          {s.links.map((l) => (
                            <li key={l.href}>
                              <MenuLink link={l} className={mobileLinkCls} onNavigate={onNavigate} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
          </li>
        );
      })}
      {siteBarLinks.map((l) => (
        <li key={l.href} className="border-b border-line">
          <Link
            href={L(l.href)}
            hrefLang={isEnglishOnlyHref(locale, l.href) ? "en" : undefined}
            onClick={onNavigate}
            aria-current={pathIsUnder(pathname, l.href) ? "page" : undefined}
            className="flex min-h-[3.25rem] items-center text-[1.0625rem] font-medium tracking-tight text-ink"
          >
            {l.i18n ? t(l.i18n) : l.text}
          </Link>
        </li>
      ))}
    </ul>
  );
}
