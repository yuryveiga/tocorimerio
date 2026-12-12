// URL language prefixes: /es/... and /pt/... mirror every public route.
// Unprefixed URLs keep their current behaviour.
export type PrefixLang = "es" | "pt";

const PREFIXES: PrefixLang[] = ["es", "pt"];
/** Routes that never get a language prefix (admin, finance, checkout/payment return). */
const EXCLUDED = [/^\/admin(\/|$)/, /^\/financeiro(\/|$)/, /^\/confirmacao(\/|$)/, /^\/carrinho(\/|$)/, /^\/\.lovable(\/|$)/, /^\/r\//];

export const isPrefixExcluded = (path: string) => EXCLUDED.some((re) => re.test(path));

export const getPathPrefix = (pathname: string): PrefixLang | null => {
  for (const p of PREFIXES) if (pathname === `/${p}` || pathname.startsWith(`/${p}/`)) return p;
  return null;
};

export const currentPrefix = (): PrefixLang | null =>
  typeof window === "undefined" ? null : getPathPrefix(window.location.pathname);

export const stripPrefix = (pathname: string): string => {
  const p = getPathPrefix(pathname);
  if (!p) return pathname || "/";
  const rest = pathname.slice(p.length + 1);
  return rest || "/";
};

/** Prefix for a language: es → /es, pt → /pt, others → none. */
export const prefixForLanguage = (lang: string): PrefixLang | null =>
  lang === "es" ? "es" : lang === "pt" ? "pt" : null;

export const withPrefix = (path: string, prefix: PrefixLang | null): string => {
  const clean = stripPrefix(path.startsWith("/") ? path : `/${path}`);
  if (!prefix || isPrefixExcluded(clean)) return clean;
  return clean === "/" ? `/${prefix}` : `/${prefix}${clean}`;
};

export const routerBasename = (): string | undefined => {
  const p = currentPrefix();
  return p ? `/${p}` : undefined;
};
