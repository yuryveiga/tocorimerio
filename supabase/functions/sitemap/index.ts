import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch Tours
    const { data: tours } = await supabase
      .from("tours")
      .select("slug, updated_at, id")
      .eq("is_active", true);

    // Fetch Blog Posts
    const { data: posts } = await supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .eq("is_published", true);

    const baseUrl = "https://tocorimerio.com";

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/blog</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;

    // Add static pages
    ["about-us", "contact", "passeio", "calendario-maracana-flamengo", "es/calendario-maracana-flamengo", "pt/calendario-maracana-flamengo"].forEach(page => {
      xml += `
  <url>
    <loc>${baseUrl}/${page}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
    });

    // Add Tours
    tours?.forEach(tour => {
      const lastMod = tour.updated_at?.split("T")[0];
      xml += `
  <url>
    <loc>${baseUrl}/passeio/${tour.slug || tour.id}</loc>
${lastMod ? `    <lastmod>${lastMod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`;
    });

    // Add Posts
    posts?.forEach(post => {
      const lastMod = post.updated_at?.split("T")[0];
      xml += `
  <url>
    <loc>${baseUrl}/blog/${post.slug}</loc>
${lastMod ? `    <lastmod>${lastMod}</lastmod>` : ""}
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`;
    });

    xml += "\n</urlset>";

    return new Response(xml, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error: any) {
    console.error("Sitemap error:", error?.message);
    return new Response(error?.message, { status: 500, headers: corsHeaders });
  }
});
