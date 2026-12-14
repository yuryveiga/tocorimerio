import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  cleanup();
  document.head.innerHTML = "";
});

it("replaces prerendered home SEO with one blog canonical and no hreflang", async () => {
  vi.resetModules();
  document.head.innerHTML = '<link rel="canonical" href="https://tocorimerio.com" data-rh-shim="h1"><link rel="alternate" hreflang="es" href="https://tocorimerio.com/es" data-rh-shim="h1"><meta name="description" content="Home" data-rh-shim="h2">';
  const { Helmet } = await import("./helmet-shim");
  render(<Helmet><link rel="canonical" href="https://tocorimerio.com/blog" /><meta name="description" content="Blog" /></Helmet>);
  expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
  expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://tocorimerio.com/blog");
  expect(document.head.querySelectorAll('link[hreflang]')).toHaveLength(0);
  expect(document.head.querySelector('meta[name="description"]')?.getAttribute("content")).toBe("Blog");
});