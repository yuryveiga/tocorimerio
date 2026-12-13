import { describe, expect, it } from "vitest";
import { getOptimizedImage, optimizeContentImages } from "./imageOptimization";

const storage = "https://example.supabase.co/storage/v1/object/public/site-images/photo.jpg";

describe("public image requests", () => {
  it("requests the intended width from storage rather than the original", () => {
    const url = new URL(getOptimizedImage(storage, 480));
    expect(url.pathname).toBe("/storage/v1/render/image/public/site-images/photo.jpg");
    expect(url.searchParams.get("width")).toBe("480");
    expect(url.searchParams.get("quality")).toBe("70");
    expect(url.searchParams.get("format")).toBe("webp");
  });
  it("resizes already transformed storage URLs to the displayed width", () => {
    const url = new URL(getOptimizedImage(storage.replace("object/public", "render/image/public") + "?width=1920&v=7", 96));
    expect(url.searchParams.get("width")).toBe("96");
    expect(url.searchParams.get("v")).toBe("7");
  });
  it("keeps external and local image URLs unchanged", () => {
    for (const url of ["/logo.png", "https://example.org/photo.jpg"]) expect(getOptimizedImage(url, 480)).toBe(url);
  });
});

describe("images inside public content", () => {
  it("uses the post title when alt is missing and defers content images", () => {
    const html = `<p>Texto preservado.</p><img src="${storage}" width="400" loading="eager" fetchpriority="high">`;
    const output = optimizeContentImages(html, "Título do post");
    const template = document.createElement("template");
    template.innerHTML = output;
    const image = template.content.querySelector("img")!;
    expect(image.alt).toBe("Título do post");
    expect(image.getAttribute("loading")).toBe("lazy");
    expect(image.getAttribute("decoding")).toBe("async");
    expect(image.hasAttribute("fetchpriority")).toBe(false);
    expect(new URL(image.src).searchParams.get("width")).toBe("400");
    expect(output.startsWith("<p>Texto preservado.</p>")).toBe(true);
  });
  it("preserves descriptive and explicitly decorative alt text", () => {
    for (const alt of ["", "Nome do guia"]) {
      const output = optimizeContentImages(`<img src="/photo.jpg" alt="${alt}">`, "Título");
      const template = document.createElement("template");
      template.innerHTML = output;
      expect(template.content.querySelector("img")!.alt).toBe(alt);
    }
  });
});
