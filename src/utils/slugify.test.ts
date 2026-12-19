import { describe, expect, it } from "vitest";
import { normalizeSlug, slugify } from "./slugify";

describe("slugify", () => {
  it("strips accents instead of dropping the letters", () => {
    expect(slugify("Pequena África Experience")).toBe("pequena-africa-experience");
    expect(slugify("História, Cultura e Resistência no Coração")).toBe("historia-cultura-e-resistencia-no-coracao");
  });

  it("limits new slugs to 60 characters, cut at a word boundary", () => {
    const slug = slugify("Pequena África Experience – História, Cultura e Resistência no Coração do Rio");
    expect(slug).toBe("pequena-africa-experience-historia-cultura-e-resistencia-no");
    expect(slug.length).toBeLessThanOrEqual(60);
  });

  it("keeps a slug of exactly 60 characters and hard-cuts a single long word", () => {
    const exact = `${"a".repeat(29)}-${"b".repeat(30)}`;
    expect(slugify(exact)).toBe(exact);
    expect(slugify("x".repeat(80))).toBe("x".repeat(60));
  });

  it("does not shorten slugs that are already stored", () => {
    const stored = "pico-da-tijuca-hiking-tour-o-ponto-mais-alto-do-parque-nacional-da-tijuca";
    expect(normalizeSlug(stored)).toBe(stored);
  });
});
