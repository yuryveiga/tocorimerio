import { getOptimizedImage } from "@/utils/imageOptimization";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, startOfDay, isBefore } from "date-fns";
import { ptBR, enUS, es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Bus, MapPin, Ticket, Trophy, Home, Clock } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { useLocale } from "@/contexts/LocaleContext";
import { useMatches } from "@/hooks/useMatches";
import { useTours } from "@/hooks/useSiteData";
import { getMatchDateInRio, isMatchOnDay } from "@/lib/dateUtils";
import { cleanMatchSlug, getCanonicalUrl, getHreflangLinks } from "@/utils/seo";

const TOUR_SLUG = "futebol-com-alma";
const PRICE_BRL = 520; // usado apenas como valor inicial; o preço exibido vem do cadastro do passeio
const locales = { pt: ptBR, en: enUS, es } as const;
const week = {
  pt: ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  es: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
};
const copy = {
  pt: {
    title: "Calendário Maracanã + Flamengo | Tour Futebol com Alma",
    desc: "Calendário diário do tour Futebol com Alma: Maracanã, Museu do Flamengo e Gávea, com transfer da Zona Sul. Veja os jogos no Maracanã e o itinerário.",
    h1: "Calendário do Tour Maracanã + Flamengo",
    sub: "Confira os próximos Tours e nosso itinerário",
    tag: "TOUR DIÁRIO • UMA EXPERIÊNCIA ALÉM DO DIA DE JOGO",
    tour: "Futebol com Alma", tourSub: "Maracanã + Museu do Flamengo + Gávea", daily: "Saídas todos os dias",
    from: "A partir de", per: "por adulto", book: "Escolher data e reservar", match: "Jogo",
    itin: "Itinerário do dia de jogo", total: "Duração total: 6 a 7 horas",
    totalSub: "Inclui encontro pré-jogo, caminhada com a torcida, a partida e o retorno após o apito final.",
    steps: [["Busca no hotel", "Van executiva com paradas em hotéis da Zona Sul. O guia busca você no lobby."], ["Chegada ao estádio", "Desembarque no ponto mais próximo do estádio. Imersão no clima pré-jogo."], ["Entrada no estádio", "Entrada com ingresso oficial nas Cadeiras (Setor Oeste), uma das melhores áreas do Maracanã."], ["Experiência do jogo", "Assista com guia trilíngue que explica curiosidades, tradições e a cultura do futebol carioca."], ["Retorno ao hotel", "Após o apito final, retorno seguro e confortável ao hotel."]],
  },
  en: {
    title: "Maracanã + Flamengo Calendar | Football with Soul Tour",
    desc: "Daily calendar for the Football with Soul tour: Maracanã, Flamengo Museum and Gávea with South Zone transfer. See Maracanã matches and the itinerary.",
    h1: "Maracanã + Flamengo Tour calendar",
    sub: "Check upcoming tours and our itinerary",
    tag: "DAILY TOUR • AN EXPERIENCE BEYOND MATCHDAY",
    tour: "Football with Soul", tourSub: "Maracanã + Flamengo Museum + Gávea", daily: "Departures every day",
    from: "From", per: "per adult", book: "Choose a date and book", match: "Match",
    itin: "Matchday itinerary", total: "Total duration: 6 to 7 hours",
    totalSub: "Includes the pre-match meeting, the walk with fans, the match itself and the return after the final whistle.",
    steps: [["Hotel pickup", "Executive van with stops at South Zone hotels. Our guide picks you up at the lobby."], ["Stadium arrival", "Drop-off at the point closest to the stadium. Pre-match atmosphere immersion."], ["Stadium entry", "Entry with official ticket in the Reserved Seats (West Sector), one of the best areas in Maracanã."], ["Match experience", "Watch with a trilingual guide who explains curiosities, traditions and Carioca football culture."], ["Return to hotel", "After the final whistle, safe and comfortable return to your hotel."]],
  },
  es: {
    title: "Calendario Maracanã + Flamengo | Tour Fútbol con Alma",
    desc: "Calendario diario del tour Fútbol con Alma: Maracanã, Museo del Flamengo y Gávea con traslado de la Zona Sur. Partidos en el Maracanã e itinerario.",
    h1: "Calendario del Tour Maracanã + Flamengo",
    sub: "Consulta los próximos tours y nuestro itinerario",
    tag: "TOUR DIARIO • UNA EXPERIENCIA MÁS ALLÁ DEL DÍA DE PARTIDO",
    tour: "Fútbol con Alma", tourSub: "Maracanã + Museo del Flamengo + Gávea", daily: "Salidas todos los días",
    from: "Desde", per: "por adulto", book: "Elegir fecha y reservar", match: "Partido",
    itin: "Itinerario del día de partido", total: "Duración total: 6 a 7 horas",
    totalSub: "Incluye el encuentro previo, la caminata con la hinchada, el partido y el regreso tras el pitazo final.",
    steps: [["Recogida en el hotel", "Van ejecutiva con paradas en hoteles de la Zona Sur. El guía te recoge en el lobby."], ["Llegada al estadio", "Desembarque en el punto más cercano al estadio. Inmersión en el ambiente previo."], ["Entrada al estadio", "Entrada con boleto oficial en Sillas (Sector Oeste), una de las mejores áreas del Maracanã."], ["Experiencia del partido", "Mira el partido con un guía trilingüe que explica curiosidades, tradiciones y la cultura del fútbol carioca."], ["Regreso al hotel", "Tras el pitazo final, regreso seguro y cómodo a tu hotel."]],
  },
};
const icons = [Bus, MapPin, Ticket, Trophy, Home];

const CalendarioMaracanaFlamengo = () => {
  const { language, formatPrice } = useLocale();
  const lang = (["pt", "en", "es"].includes(language) ? language : "en") as keyof typeof copy;
  const c = copy[lang];
  const { data: matches } = useMatches();
  const { data: tours } = useTours();
  const priceBrl = tours?.find((t) => t.slug === TOUR_SLUG)?.price ?? PRICE_BRL;
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const today = startOfDay(new Date());

  const upcoming = useMemo(() => (matches || []).filter(m => m.status === "available" && getMatchDateInRio(m.match_date) >= today && m.home_team?.trim() && m.away_team?.trim()), [matches]);
  const days = useMemo(() => eachDayOfInterval({ start: month, end: endOfMonth(month) }), [month]);
  const lead = getDay(month);
  const tourLink = (d?: Date) => `/passeio/${TOUR_SLUG}${d ? `?data=${format(d, "yyyy-MM-dd")}` : ""}`;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{c.title}</title>
        <meta name="description" content={c.desc} />
        <link rel="canonical" href={getCanonicalUrl("/calendario-maracana-flamengo")} />
        {getHreflangLinks("/calendario-maracana-flamengo").map((l) => (
          <link key={l.hreflang} rel="alternate" hrefLang={l.hreflang} href={l.href} />
        ))}
      </Helmet>
      <Header />
      <main className="container mx-auto px-4 pt-28 pb-16 max-w-5xl">
        <header className="text-center mb-10">
          <h1 className="font-playfair text-3xl md:text-5xl font-bold mb-3">{c.h1}</h1>
          <p className="text-muted-foreground">{c.sub}</p>
        </header>

        <Card className="overflow-hidden mb-10 grid md:grid-cols-2">
          <img src={getOptimizedImage("https://ogzasprtfgimjqrtcseg.supabase.co/storage/v1/object/public/site-images/1796951392145_rzikzi6x0nf.webp", 600, 80, undefined, "contain")} alt={`${c.tour} – Maracanã`} className="w-full h-56 md:h-full object-cover" decoding="async" loading="eager" {...{ fetchpriority: "high" }} srcSet={[320, 480, 640, 960, 1280].map(width => `${getOptimizedImage("https://ogzasprtfgimjqrtcseg.supabase.co/storage/v1/object/public/site-images/1796951392145_rzikzi6x0nf.webp", width, 80, undefined, "contain")} ${width}w`).join(", ")} sizes="(max-width: 768px) 100vw, 50vw" />
          <div className="p-6 flex flex-col justify-center gap-2">
            <p className="text-xs font-semibold tracking-wider text-primary">{c.tag}</p>
            <h2 className="font-playfair text-2xl font-bold">{c.tour}</h2>
            <p>{c.tourSub}</p>
            <p className="text-sm text-muted-foreground">{c.daily}</p>
            <p className="text-lg">{c.from} <strong>{formatPrice(priceBrl)}</strong> {c.per}</p>
            <Link to={tourLink()} className="mt-2 inline-flex justify-center rounded-md bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90">{c.book}</Link>
          </div>
        </Card>

        <section className="mb-12 rounded-xl bg-card text-card-foreground border p-4">
          <div className="flex items-center justify-between mb-4">
            <button aria-label="Previous month" onClick={() => setMonth(subMonths(month, 1))} disabled={!isBefore(today, month) && startOfMonth(today).getTime() === month.getTime()} className="p-2 rounded hover:bg-muted disabled:opacity-30"><ChevronLeft /></button>
            <h2 className="font-playfair text-2xl font-bold capitalize">{format(month, "MMMM yyyy", { locale: locales[lang] })}</h2>
            <button aria-label="Next month" onClick={() => setMonth(addMonths(month, 1))} className="p-2 rounded hover:bg-muted"><ChevronRight /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted-foreground mb-1">
            {week[lang].map(d => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: lead }).map((_, i) => <div key={`e${i}`} />)}
            {days.map(d => {
              const past = isBefore(d, today);
              const dayMatches = upcoming.filter(m => isMatchOnDay(m.match_date, d));
              return (
                <div key={d.toISOString()} className={`min-h-[84px] rounded border p-1 text-left text-xs flex flex-col gap-1 ${past ? "bg-muted text-muted-foreground opacity-60" : "bg-background"}`}>
                  <span className="font-semibold">{format(d, "d")}</span>
                  {!past && (
                    <Link to={tourLink(d)} className="rounded bg-primary/10 px-1 py-0.5 text-primary hover:bg-primary/20 leading-tight">
                      ⚽ {c.tour}<span className="hidden sm:inline"> • {formatPrice(priceBrl)}</span>
                    </Link>
                  )}
                  {dayMatches.map(m => (
                    <Link key={m.id} to={`/match/${cleanMatchSlug(m.slug)}`} className="rounded bg-accent px-1 py-0.5 leading-tight hover:opacity-80">
                      🏟️ {m.home_team} x {m.away_team}
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h2 className="font-playfair text-3xl font-bold text-center mb-8">{c.itin}</h2>
          <ol className="space-y-4 max-w-2xl mx-auto">
            {c.steps.map(([t, d], i) => {
              const Icon = icons[i];
              return (
                <li key={t} className="flex gap-4 items-start">
                  <span className="shrink-0 rounded-full bg-primary text-primary-foreground p-3"><Icon className="h-5 w-5" /></span>
                  <div><h3 className="font-semibold">{t}</h3><p className="text-muted-foreground text-sm">{d}</p></div>
                </li>
              );
            })}
          </ol>
          <Card className="max-w-2xl mx-auto mt-8 p-5 flex gap-3 items-start">
            <Clock className="h-5 w-5 text-primary mt-0.5" />
            <div><p className="font-semibold">{c.total}</p><p className="text-sm text-muted-foreground">{c.totalSub}</p></div>
          </Card>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default CalendarioMaracanaFlamengo;
