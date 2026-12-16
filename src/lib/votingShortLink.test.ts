import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const html = readFileSync("index.html", "utf8");
const script = html.match(/<script id="voting-short-link">([\s\S]*?)<\/script>/)![1];

describe("voting short link", () => {
  it.each(["/votar", "/votar/", "/pt/votar", "/es/votar"])("redirects %s with the requested prefilled names", (pathname) => {
    const replace = vi.fn();
    runInNewContext(script, { window: { location: { pathname, replace } } });
    expect(replace).toHaveBeenCalledTimes(1);
    const url = new URL(replace.mock.calls[0][0]);
    expect(url.origin).toBe("https://docs.google.com");
    expect(url.pathname).toBe("/forms/d/e/1FAIpQLSefN7-rRzF22UiZZtuP8hdw9iCUw--imFYguwf1ZcfC-dHd8A/viewform");
    expect(url.searchParams.get("usp")).toBe("pp_url");
    expect(url.searchParams.get("entry.1099726057")).toBe("Marius Dobbin / Léo Monteiro @tocorimerio");
    expect(url.searchParams.get("entry.1484703750")).toBe("Carlos Fernandes (Centro Histórico) @passeadorcarioca");
    expect(url.searchParams.get("entry.2009964339")).toBe("Leonel Leandro (Chefe Concierge do Fairmont Copacabana) @fairmontrio");
  });

  it("leaves unrelated pages unchanged", () => {
    const replace = vi.fn();
    for (const pathname of ["/pt", "/", "/votar-outro", "/blog/votar"]) {
      runInNewContext(script, { window: { location: { pathname, replace } } });
    }
    expect(replace).not.toHaveBeenCalled();
  });
});