import { beforeEach, describe, expect, it } from "vitest";
import { getHreflangLinks, getRouteLanguages, isActiveLanguageAvailable } from "./seo";

const visit = (path: string) => window.history.replaceState({}, "", path);
const alternates = (path: string, languages?: ("en" | "pt" | "es")[]) =>
  Object.fromEntries(getHreflangLinks(path, languages).map((link) => [link.hreflang, link.href]));

describe("localized SEO URLs", () => {
  beforeEach(() => visit("/"));

  it("uses unprefixed English and prefixed Portuguese and Spanish alternates", () => {
    expect(alternates("/about-us")).toEqual({
      en: "https://tocorimerio.com/about-us",
      "pt-BR": "https://tocorimerio.com/pt/about-us",
      es: "https://tocorimerio.com/es/about-us",
      "x-default": "https://tocorimerio.com/about-us",
    });
  });

  it("keeps x-default on the unprefixed URL when visiting a translation", () => {
    visit("/pt/about-us");
    expect(alternates("/about-us")["x-default"]).toBe("https://tocorimerio.com/about-us");
  });

  it("emits no alternate links for the single-version blog", () => {
    expect(getHreflangLinks("/blog")).toEqual([]);
    expect(getHreflangLinks("/blog/example-post")).toEqual([]);
  });

  it("removes hreflang and marks an unsupported active language unavailable", () => {
    visit("/es/things-to-do-in-rio-de-janeiro");
    expect(getRouteLanguages("/things-to-do-in-rio-de-janeiro")).toEqual(["en"]);
    expect(getHreflangLinks("/things-to-do-in-rio-de-janeiro")).toEqual([]);
    expect(isActiveLanguageAvailable("/things-to-do-in-rio-de-janeiro")).toBe(false);
  });

  it("omits a missing tour translation without hiding available versions", () => {
    visit("/pt/passeio/example");
    expect(alternates("/passeio/example", ["en", "pt"])).toEqual({
      en: "https://tocorimerio.com/passeio/example",
      "pt-BR": "https://tocorimerio.com/pt/passeio/example",
      "x-default": "https://tocorimerio.com/passeio/example",
    });
    visit("/es/passeio/example");
    expect(getHreflangLinks("/passeio/example", ["en", "pt"])).toEqual([]);
    expect(isActiveLanguageAvailable("/passeio/example", ["en", "pt"])).toBe(false);
  });
});
