import { createRoot, hydrateRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { routerBasename } from "@/lib/langPrefix";
import App from "./App.tsx";
import "./index.css";

// SEO: normalize legacy URLs that contain the non-breaking hyphen (U+2011, %E2%80%91)
// coming from old sitemap/GSC entries. Replace with normal hyphen and 301-equivalent redirect.
(() => {
  try {
    const { pathname, search, hash } = window.location;
    const decoded = decodeURIComponent(pathname);
    if (decoded.includes("\u2011")) {
      const fixed = decoded.replace(/\u2011/g, "-");
      window.location.replace(fixed + search + hash);
    }
  } catch {}
})();

// Consolidate the retired generic Matchday tour into the trip-planning page.
(() => {
  try {
    const { pathname, search, hash } = window.location;
    const normalized = decodeURIComponent(pathname).replace(/\/+$/, "");
    if (normalized === "/passeio/maracana-matchday" || normalized === "/passeio/maracanã-matchday") {
      window.location.replace(`/football-experiences-in-rio-de-janeiro${search}${hash}`);
    }
  } catch {}
})();

// SEO: redirect legacy blog slugs to their new shortened versions
(() => {
  try {
    const LEGACY_SLUGS: Record<string, string> = {
      "tours-in-lapa-rios-historic-heart-by-day-samba-capital-by-night": "tours-in-lapa",
      "tours-in-santa-teresa-rios-bohemian-hilltop-village": "pontos-turisticos-em-santa-teresa",
      "tours-in-ipanema-rios-effortlessly-chic-beach-neighborhood": "tours-in-ipanema",
      "tours-in-copacabana-the-iconic-rio-beach-without-tourist-traps": "tours-in-copacabana",
      "sunset-in-rio-de-janeiro-a-practical-guide-to-the-best-viewpoints-in-the-city": "sunset-in-rio-de-janeiro-guide",
      "sunset-in-rio-de-janeiro-the-golden-hour-youll-never-forget": "sunset-rio-de-janeiro-golden-hour-experience",
      // Duplicados unificados (o artigo antigo passa a apontar para a versão mantida)
      "tours-in-santa-teresa": "pontos-turisticos-em-santa-teresa",
      "o-que-fazer-no-rj-com-chuva": "things-to-do-in-rio-de-janeiro-when-it-rains",
      "melhor-feijoada-rio-de-janeiro": "best-feijoada-rio-de-janeiro-tourists",
      // Slug antigo corrigido para versão otimizada
      "blogcopa-do-mundo-feminina-2027-maracana": "copa-do-mundo-feminina-2027-maracana",
    };

    const { pathname, search, hash } = window.location;
    const match = decodeURIComponent(pathname).match(/^\/blog\/([^/]+)\/?$/);
    if (match && LEGACY_SLUGS[match[1]]) {
      window.location.replace(`/blog/${LEGACY_SLUGS[match[1]]}${search}${hash}`);
    }
  } catch {}
})();

// Redirect the spaced landing URL to the clean hyphenated version
(() => {
  try {
    const { pathname, search, hash } = window.location;
    const decoded = decodeURIComponent(pathname).replace(/\/+$/, "");
    if (decoded === "/Flamengo x Independiente del Valle-libertadores-maracana-tickets") {
      window.location.replace(`/Flamengo-x-Independiente-del-Valle-libertadores-maracana-tickets${search}${hash}`);
    }
  } catch {}
})();

// SEO: a landing do Vasco x Boca saiu do endereço "libertadores" para o nome da
// competição real (Sulamericana). O endereço antigo continua levando ao novo.
(() => {
  try {
    const { pathname, search, hash } = window.location;
    const decoded = decodeURIComponent(pathname).replace(/\/+$/, "");
    if (decoded === "/vasco-x-boca-libertadores-maracana") {
      window.location.replace(`/vasco-x-boca-sulamericana-maracana${search}${hash}`);
    }
  } catch {}
})();

// Analytics: keep Google Ads click ids / utm params for attribution (canonical
// URLs stay clean) and report WhatsApp clicks from a single global listener.
import { captureAttribution, initWhatsappTracking } from "./lib/analytics";
captureAttribution();
initWhatsappTracking();

import { mountVendasFrame } from "./lib/vendasFrame";
const rootElement = document.getElementById("root")!;
const framedShell = mountVendasFrame(rootElement);



if (!framedShell) createRoot(rootElement).render(
  <HelmetProvider>
    <BrowserRouter basename={routerBasename()}>
      <App />
    </BrowserRouter>
  </HelmetProvider>
);

