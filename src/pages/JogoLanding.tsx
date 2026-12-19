import { getOptimizedImage } from "@/utils/imageOptimization";
import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Calendar, MapPin, Ticket, ArrowRight, Check, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useMatches } from "@/hooks/useMatches";
import { getCanonicalUrl, getHreflangLinks, isActiveLanguageAvailable, generateSportsEventSchema, generateBreadcrumbsSchema, cleanMatchSlug } from "@/utils/seo";
import { normalizeSlug } from "@/utils/slugify";
import { getMatchDateInRio, getMatchHour } from "@/lib/dateUtils";
import { getMatchEventStatus } from "@/lib/matchEventStatus";
import { getMatchSeo } from "@/lib/matchSeo";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";

const FEATURED_VIDEO_ID = "-Wmc5Aqj4iU";
const FEATURED_VIDEO_TITLE = "A experiência de um jogo no Maracanã";

export default function JogoLanding() {
  const { id } = useParams<{ id: string }>();
  const { data: matches, isLoading } = useMatches();
  const [videoOpen, setVideoOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const match = matches?.find((m) => m.slug === id || m.id === id);

  if (!match) {
    return <Navigate to="/maracana-calendario" replace />;
  }

  const dateRio = getMatchDateInRio(match.match_date);
  const formattedDate = format(dateRio, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const hour = getMatchHour(match.match_date);
  const { title, description } = getMatchSeo(match, "pt");
  const cleanSlug = normalizeSlug(match.slug || `${match.home_team}-vs-${match.away_team}`) || match.id;
  const canonical = getCanonicalUrl(`/jogo/${cleanSlug}`);
  const matchUrl = `/match/${match.slug || match.id}`;
  const minPrice = match.min_price || match.price || 0;

  const schema = generateSportsEventSchema({
    name: `${match.home_team} x ${match.away_team}`,
    description,
    startDate: match.match_date,
    eventStatus: getMatchEventStatus(match.status || ""),
    imageUrl: match.home_team_logo || match.away_team_logo,
    url: canonical,
    homeTeam: match.home_team,
    awayTeam: match.away_team,
    venueName: match.stadium || "Estádio do Maracanã",
    offerUrl: `${getCanonicalUrl(matchUrl)}`,
    offerPrice: minPrice,
    offerCurrency: "BRL",
  });

  const breadcrumbSchema = generateBreadcrumbsSchema([
    { name: "Início", url: getCanonicalUrl("/") },
    { name: "Maracanã", url: getCanonicalUrl("/maracana-calendario") },
    { name: `${match.home_team} x ${match.away_team}`, url: getCanonicalUrl(`/jogo/${cleanSlug}`) },
  ]);

  const included = (match.included_json || []).map((i: any) => i.text).filter(Boolean);

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `Experiência ${match.home_team} x ${match.away_team} no Maracanã`,
    description: `Veja como é a experiência de assistir ${match.home_team} x ${match.away_team} no Estádio do Maracanã com guia bilíngue e ingresso oficial.`,
    thumbnailUrl: `https://img.youtube.com/vi/${FEATURED_VIDEO_ID}/maxresdefault.jpg`,
    uploadDate: match.match_date,
    embedUrl: `https://www.youtube.com/embed/${FEATURED_VIDEO_ID}`,
    contentUrl: `https://www.youtube.com/watch?v=${FEATURED_VIDEO_ID}`,
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content={isActiveLanguageAvailable(`/jogo/${cleanSlug}`) ? "index, follow" : "noindex, follow"} />
        <link rel="canonical" href={canonical} />
        {getHreflangLinks(`/jogo/${cleanSlug}`).map((l) => (
          <link key={l.hreflang} rel="alternate" hrefLang={l.hreflang} href={l.href} />
        ))}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        {match.home_team_logo && <meta property="og:image" content={match.home_team_logo} />}
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(videoSchema)}</script>
      </Helmet>

      <Header />

      <main className="pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero */}
          <header className="text-center mb-10">
            <p className="text-sm uppercase tracking-widest text-primary font-semibold mb-3">
              {match.competition || "Jogo no Maracanã"}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-foreground mb-6">
              {match.home_team} <span className="text-primary">x</span> {match.away_team}
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-6 text-muted-foreground mb-8">
              <span className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                {formattedDate} • {hour}
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                {match.stadium || "Maracanã"}, Rio de Janeiro
              </span>
            </div>

            {match.home_team_logo && match.away_team_logo && (
              <div className="flex items-center justify-center gap-8 my-8">
                <img src={getOptimizedImage(match.home_team_logo, 128, 80, undefined, "contain")} alt={match.home_team} className="w-24 h-24 sm:w-32 sm:h-32 object-contain" loading="eager" decoding="async" />
                <span className="text-3xl font-bold text-muted-foreground">VS</span>
                <img src={getOptimizedImage(match.away_team_logo, 128, 80, undefined, "contain")} alt={match.away_team} className="w-24 h-24 sm:w-32 sm:h-32 object-contain" loading="eager" decoding="async" />
              </div>
            )}

            <div className="bg-card border border-border rounded-2xl p-6 max-w-md mx-auto mb-6">
              <p className="text-sm text-muted-foreground mb-1">A partir de</p>
              <p className="text-4xl font-bold text-primary mb-4">
                R$ {Number(minPrice).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </p>
              <Button asChild size="lg" className="w-full text-base">
                <Link to={matchUrl}>
                  Ver disponibilidade e comprar
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </div>
          </header>

          {/* Description */}
          {match.description_pt && (
            <section className="prose prose-lg max-w-3xl mx-auto mb-12 text-foreground">
              <h2 className="font-serif text-2xl font-bold mb-4">Sobre o jogo</h2>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {match.description_pt}
              </p>
            </section>
          )}

          {/* Included */}
          {included.length > 0 && (
            <section className="max-w-3xl mx-auto mb-12">
              <h2 className="font-serif text-2xl font-bold mb-6 text-center">O que está incluso</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {included.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-3 bg-muted/40 rounded-xl p-4">
                    <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Featured Video */}
          <section className="max-w-3xl mx-auto mb-12">
            <h2 className="font-serif text-2xl font-bold mb-6 text-center">Veja a experiência no Maracanã</h2>
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-xl border border-border">
              {!videoOpen ? (
                <button
                  type="button"
                  onClick={() => setVideoOpen(true)}
                  className="group absolute inset-0 w-full h-full p-0 border-0 cursor-pointer"
                  aria-label={`Reproduzir vídeo: ${FEATURED_VIDEO_TITLE}`}
                >
                  <img
                    src={`https://img.youtube.com/vi/${FEATURED_VIDEO_ID}/maxresdefault.jpg`}
                    alt={FEATURED_VIDEO_TITLE}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy" decoding="async"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-primary/90 text-white flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-110">
                      <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" />
                    </div>
                  </div>
                </button>
              ) : (
                <iframe
                  src={`https://www.youtube.com/embed/${FEATURED_VIDEO_ID}?rel=0&autoplay=1`}
                  title={FEATURED_VIDEO_TITLE}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              )}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-3">
              Assista como é viver um jogo de {match.home_team} x {match.away_team} de perto.
            </p>
          </section>

          {/* Final CTA */}
          <section className="text-center bg-primary/5 border border-primary/20 rounded-3xl p-10 max-w-3xl mx-auto">
            <Ticket className="w-12 h-12 text-primary mx-auto mb-4" />
            <h2 className="font-serif text-3xl font-bold mb-3">
              Garanta sua experiência inesquecível
            </h2>
            <p className="text-muted-foreground mb-6">
              Vagas limitadas para {match.home_team} x {match.away_team}. Reserve com antecedência.
            </p>
            <Button asChild size="lg">
              <Link to={matchUrl}>
                Ver pacotes e reservar
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
