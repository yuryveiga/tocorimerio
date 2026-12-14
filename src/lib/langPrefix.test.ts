import { describe, expect, it } from "vitest";
import { getPathPrefix, stripPrefix, withPrefix } from "./langPrefix";

describe("URL language prefixes", () => {
  it("maps / to English, /pt to Portuguese and /es to Spanish", () => {
    expect(getPathPrefix("/")).toBeNull();
    expect(getPathPrefix("/pt/passeio")).toBe("pt");
    expect(getPathPrefix("/es/passeio")).toBe("es");
  });

  it("builds equivalent localized URLs without duplicating prefixes", () => {
    expect(withPrefix("/passeio", null)).toBe("/passeio");
    expect(withPrefix("/passeio", "pt")).toBe("/pt/passeio");
    expect(withPrefix("/es/passeio", "pt")).toBe("/pt/passeio");
    expect(withPrefix("/", "es")).toBe("/es");
  });

  it("recovers the logical route from a translated URL", () => {
    expect(stripPrefix("/pt")).toBe("/");
    expect(stripPrefix("/es/blog/example")).toBe("/blog/example");
  });
});
