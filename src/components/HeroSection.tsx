import { useSiteLanguage } from "@/contexts/LocaleContext";
import { tl } from "@/lib/tl";
import React, { useState, useEffect } from "react";
import ChevronDown from "lucide-react/dist/esm/icons/chevron-down";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right";
import ShieldCheck from "lucide-react/dist/esm/icons/shield-check";
import Award from "lucide-react/dist/esm/icons/award";
import Lock from "lucide-react/dist/esm/icons/lock";
import Flame from "lucide-react/dist/esm/icons/flame";
import { Button } from "@/components/ui/button";
import { useSiteData } from "@/hooks/useSiteData";
import { useLocale } from "@/contexts/LocaleContext";
import { SocialProof } from "./SocialProof";
import { useIsMobile } from "@/hooks/use-mobile";
import { getOptimizedImage } from "@/utils/imageOptimization";

export function HeroSection() {
  const { images, siteSettings, socialMedia } = useSiteData();
  const { t, language } = useLocale();
  const isMobile = useIsMobile();
  const [currentBg, setCurrentBg] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  // Slideshow das imagens 2/3: só renderizamos DEPOIS que a LCP terminou de
  // pintar. Isso evita competir por banda no mobile (economia de ~500KB no
  // primeiro paint em 4G lento).
  const [showRestSlides, setShowRestSlides] = useState(false);
  const heroStyle = siteSettings['hero_style'] || "style1";

  const heroTitleKey = language === 'pt' ? 'hero_title' : `hero_title_${language}`;
  const heroSubtitleKey = language === 'pt' ? 'hero_subtitle' : `hero_subtitle_${language}`;

  // German/French/Italian use the built-in translated headline (admin texts exist only in PT/EN/ES).
  const extraLang = ['de', 'fr', 'it'].includes(useSiteLanguage());
  const siteLang = useSiteLanguage();
  const heroTitle = (extraLang ? siteSettings[`hero_title_${siteLang}`] : (siteSettings[heroTitleKey] || siteSettings['hero_title'])) ||
    tl(language, { pt: 'Passeios Privados no Rio de Janeiro com Guias Locais', es: 'Tours Privados en Río de Janeiro con Guías Locales', en: 'Private Tours in Rio de Janeiro with Local Guides', de: "Private Touren in Rio de Janeiro mit lokalen Guides", fr: "Visites privées à Rio de Janeiro avec des guides locaux", it: "Tour Privati a Rio de Janeiro con Guide Locali" });
  const heroSubtitle = (!extraLang && (siteSettings[heroSubtitleKey] || siteSettings['hero_subtitle'])) ||
    tl(language, { pt: 'Descubra o Rio com segurança: guias locais bilíngues, transporte privado e experiências sob medida.', es: 'Descubre Río con seguridad: guías locales bilingües, transporte privado y experiencias a medida.', en: 'Discover Rio safely with bilingual local guides, private transportation and tailor-made experiences.', de: "Entdecken Sie Rio sicher mit zweisprachigen lokalen Guides, privatem Transport und maßgeschneiderten Erlebnissen.", fr: "Découvrez Rio en toute sécurité avec des guides locaux bilingues, un transport privé et des expériences sur mesure.", it: "Scopri Rio in totale sicurezza con guide locali bilingui, trasporto privato ed esperienze su misura." });
  const hideUrgency = siteSettings['hide_urgency'] === 'true';

  // Mobile-only headline: a specific promise instead of the generic title.
  const mobileTitle =
    (!extraLang && siteSettings['hero_title_mobile']) ||
    tl(language, { pt: 'Passeios privados no Rio com guias locais', es: 'Tours privados en Río con guías locales', en: 'Private Tours in Rio with Local Guides', de: "Private Touren in Rio mit lokalen Guides", fr: "Visites privées à Rio avec des guides locaux", it: "Tour Privati a Rio con Guide Locali" });

  const siteName = siteSettings['site_name'] || 'Tocorime Rio';
  const logoUrl = siteSettings?.logo_url || images['logo'];

  // Default shown immediately — no API wait (critical for LCP)
  // AVIF used as preload; <img>/CSS load this AVIF (~200KB vs ~258KB WebP, ~22% smaller).
  // Precisa ser EXATAMENTE o mesmo arquivo de site_images.hero_bg — senão o
  // browser baixa a imagem do hero duas vezes (a padrão e, depois, a do banco).
  const DEFAULT_HERO = "https://ogzasprtfgimjqrtcseg.supabase.co/storage/v1/object/public/site-images/1776157066514_2zl4bonrweg.webp";

  const availableBgs = [
    images["hero_bg"],
    images["hero_bg_2"],
    images["hero_bg_3"]
  ].filter(Boolean);

  // If admin hasn't set any images yet, show the default immediately.
  // Once the API resolves, availableBgs will have real URLs and override.
  const rawHeroBgs = availableBgs.length > 0 ? availableBgs : [DEFAULT_HERO];

  // Nunca sirva o original: mesmo no desktop, o arquivo de origem chega a
  // ~1.5MB. Passamos tudo pelo transformador de imagem do storage, que devolve
  // WebP/AVIF conforme o Accept do browser.
  const heroBgs = isMobile
    ? rawHeroBgs.map((u) => getOptimizedImage(u, 640, 45))
    : rawHeroBgs.map((u) => getOptimizedImage(u, 1920, 62));

  // srcset responsivo para a imagem LCP — o browser baixa só a largura que
  // realmente precisa. No celular a foto fica atrás de um overlay preto 50%,
  // então qualidade 45 em até 750px é indistinguível e corta ~60% do peso.
  // MANTER EM SINCRONIA com o preload do hero em index.html.
  const HERO_WIDTHS_MOBILE = [360, 480, 640, 750];
  const HERO_WIDTHS_DESKTOP = [1080, 1280, 1600, 1920];
  const heroSrcSet = (raw: string) =>
    (isMobile ? HERO_WIDTHS_MOBILE : HERO_WIDTHS_DESKTOP)
      .map((w) => `${getOptimizedImage(raw, w, w <= 750 ? 45 : 62)} ${w}w`)
      .join(", ");

  // No mobile o slideshow (2ª/3ª imagem) só gasta banda e CPU — 1 imagem basta.
  const slides = isMobile ? heroBgs.slice(0, 1) : heroBgs;

  useEffect(() => {
    if (slides.length <= 1) return;
    if (!showRestSlides) return;
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length, showRestSlides]);

  // Adia carregamento das imagens 2/3 do slideshow até depois do LCP + idle.
  useEffect(() => {
    if (showRestSlides) return;
    if (isMobile) return; // mobile só usa 1 imagem — nada a adiar
    let cancelled = false;
    const trigger = () => { if (!cancelled) setShowRestSlides(true); };
    // Espera 3.5s OU idle callback — o que vier primeiro após o LCP.
    const t = window.setTimeout(trigger, 3500);
    const idle = (window as any).requestIdleCallback?.(
      () => window.setTimeout(trigger, 1500),
      { timeout: 4000 }
    );
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      if (idle && (window as any).cancelIdleCallback) (window as any).cancelIdleCallback(idle);
    };
  }, [showRestSlides, isMobile]);

  // Subtle parallax — translate backgrounds + content while scrolling past hero.
  // Desativado no mobile: re-renderizar o hero a cada frame de scroll é a maior
  // fonte de bloqueio de main thread (TBT/INP) em celulares.
  useEffect(() => {
    if (isMobile) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setScrollY(window.scrollY);
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isMobile]);

  const contentParallax = {
    transform: `translate3d(0, ${Math.min(scrollY * 0.18, 120)}px, 0)`,
    opacity: Math.max(1 - scrollY / 600, 0),
  };
  const overlayParallax = {
    transform: `translate3d(0, ${Math.min(scrollY * 0.08, 60)}px, 0)`,
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleWhatsAppClick = () => {
    const whatsapp = socialMedia.find(s => 
      s.platform.toLowerCase().includes('whatsapp') || 
      (s.icon_name && s.icon_name.toLowerCase().includes('phone'))
    );
    if (whatsapp) {
      const cleanNumber = whatsapp.url.replace(/[^\d+]/g, "");
      const url = whatsapp.url.startsWith('http') 
        ? whatsapp.url 
        : `https://wa.me/${cleanNumber.replace('+', '')}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      // Fallback
      window.open('https://wa.me/5521999999999', '_blank');
    }
  };

  // Split heroTitle into per-word spans with staggered reveal animation.
  const renderRevealTitle = (text: string = heroTitle) => (
    <span className="title-reveal">
      {text.split(/(\s+)/).map((word, i) =>
        word.trim() === '' ? (
          <React.Fragment key={i}>{word}</React.Fragment>
        ) : (
          <span key={i} style={{ animationDelay: `${0.1 + i * 0.06}s` }}>{word}</span>
        )
      )}
    </span>
  );

  // Responsive title: specific promise on mobile, full title from settings on desktop.
  const renderHeroTitle = () => (
    <>
      <span className="sm:hidden">{renderRevealTitle(mobileTitle)}</span>
      <span className="hidden sm:inline">{renderRevealTitle()}</span>
    </>
  );

  // ======== Reusable hero content blocks (shared across all 3 styles) ========
  const MiniBrand = ({ light = true }: { light?: boolean }) => (
    <div className={`flex items-center justify-center gap-2.5 mb-4 ${light ? 'text-white/90' : 'text-foreground/85'}`}>
      {/* Reserve fixed space for the logo even before it loads, so the
          hero content doesn't reflow when useSiteData hydrates (fixes CLS). */}
      <div className="h-20 w-20 sm:h-24 sm:w-24 flex items-center justify-center shrink-0">
        {logoUrl && (
          <img
            src={getOptimizedImage(logoUrl, 96, 80, undefined, "contain")}
            alt={siteName}
            width={96}
            height={96}
            className="h-full w-full object-contain drop-shadow-lg"
            loading="eager"
            decoding="async"
          />
        )}
      </div>
      <span className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight">{siteName}</span>
    </div>
  );

  const SocialProofChip = ({ light = true }: { light?: boolean }) => (
    <SocialProof light={light} className="mb-6" />
  );

  const Audience = ({ light = true }: { light?: boolean }) => (
    <p className={`hidden sm:block text-sm sm:text-base font-sans font-medium mb-5 ${light ? 'text-white/80' : 'text-muted-foreground'}`}>
      {t('hero_audience')}
    </p>
  );

  const Guarantees = ({ light = true, mobile = false }: { light?: boolean; mobile?: boolean }) => (
    <div className={`${mobile ? 'flex sm:hidden mt-5' : 'hidden sm:flex'} flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-7 text-xs sm:text-sm font-medium ${light ? 'text-white/85' : 'text-muted-foreground'}`}>
      <span className="inline-flex items-center gap-1.5"><Award className="w-4 h-4 text-accent" />{t('guarantee_guides')}</span>
      <span className="inline-flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-accent" />{t('guarantee_entry')}</span>
      <span className="inline-flex items-center gap-1.5"><Lock className="w-4 h-4 text-accent" />{t('guarantee_payment')}</span>
    </div>
  );

  const HeroCTAs = ({ light = true }: { light?: boolean }) => (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto mx-auto">
      <Button
        size="lg"
        onClick={handleWhatsAppClick}
        className="shimmer-cta group h-14 sm:h-12 text-base sm:text-lg px-8 font-bold font-sans bg-accent hover:bg-accent/90 text-accent-foreground shadow-[0_8px_30px_-4px_hsl(var(--accent)/0.5)] hover:shadow-[0_12px_40px_-4px_hsl(var(--accent)/0.7)] transition-all hover:scale-[1.02]"
      >
        {t('plan_custom_tour')}
        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
      </Button>
      <Button
        size="lg"
        variant="outline"
        onClick={() => scrollTo("tours")}
        className={`hidden sm:inline-flex h-14 sm:h-12 text-base sm:text-lg px-8 font-semibold font-sans border-2 ${light ? 'bg-white/10 backdrop-blur-sm border-white/40 text-white hover:bg-white hover:text-foreground' : ''}`}
      >
        {t('cta_see_tours')}
      </Button>
    </div>
  );

  const ScarcityBadge = ({ light = true }: { light?: boolean }) => hideUrgency ? null : (
    <div className="mt-6 hidden sm:flex justify-center">
      <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold animate-pulse ${light ? 'bg-accent/95 text-accent-foreground shadow-lg' : 'bg-accent/15 text-accent border border-accent/40'}`}>
        <Flame className="w-4 h-4" />
        {t('last_spots_week')}
      </span>
    </div>
  );

  const renderSlideshowBackgrounds = () => (
    <>
      {slides.map((bg, index) => index > 0 && !showRestSlides ? null : (
        <div
          key={index}
          className={`absolute inset-0 transition-opacity duration-1000 bg-cover bg-center bg-no-repeat ${index === currentBg ? 'opacity-100' : 'opacity-0'}`}
          style={
            isMobile
              // Mobile: sem ken-burns (anima 1 camada em tela cheia = CPU/GPU cara).
              ? undefined
              : { animation: `ken-burns 14s ease-in-out ${index * 2}s infinite alternate`, willChange: 'transform' }
          }
        >
          {/* A <img> é a própria imagem visível do hero (não há mais
              background-image, que impedia srcset e baixava o original inteiro).
              fetchpriority="high" no índice 0 marca o candidato a LCP. */}
          <img
            src={bg}
            srcSet={rawHeroBgs[index] ? heroSrcSet(rawHeroBgs[index]) : undefined}
            sizes="100vw"
            alt=""
            aria-hidden="true"
            width={1920}
            height={1080}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            {...{ fetchpriority: index === 0 ? "high" : "low" }}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-black/50" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/20 to-transparent z-[5]" />
    </>
  );

  // ============================ STYLE 3: Glassmorphism ============================
  if (heroStyle === "style3") {
    return (
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
        {renderSlideshowBackgrounds()}
        <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 mt-16 animate-fade-in-up min-h-[720px] sm:min-h-[760px]" style={contentParallax}>
          <div className="bg-background/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 sm:p-12 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-60"></div>

            <MiniBrand />
            <div className="flex justify-center"><SocialProofChip /></div>

            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-bold mb-4 text-white text-balance drop-shadow-lg leading-tight">
              {renderHeroTitle()}
            </h1>

            <p className="text-base sm:text-lg text-white/90 max-w-2xl mx-auto mb-3 font-sans">
              {heroSubtitle}
            </p>

            <Audience />
            <Guarantees />
            <HeroCTAs />
            <Guarantees mobile />
            <ScarcityBadge />
          </div>
        </div>
      </section>
    );
  }

  // ============================ STYLE 2: Split Screen ============================
  if (heroStyle === "style2") {
    return (
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-background">
        <div className="absolute inset-0 w-full lg:w-[70%] lg:left-[30%] z-0 h-[50vh] lg:h-full top-0 lg:top-0 mt-16 lg:mt-0" style={overlayParallax}>
          {renderSlideshowBackgrounds()}
          <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-background via-background/90 to-transparent w-full lg:w-64 z-10 hidden lg:block"></div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/90 to-transparent h-32 z-10 block lg:hidden"></div>
        </div>

        <div className="w-full lg:w-[55%] relative z-10 flex items-center justify-center p-6 sm:p-12 lg:p-20 bg-background lg:bg-transparent lg:bg-gradient-to-r lg:from-background lg:via-background lg:to-transparent mt-[50vh] lg:mt-0" style={contentParallax}>
          <div className="max-w-xl w-full text-center lg:text-left animate-fade-in-up min-h-[720px]">
            <div className="lg:justify-start"><MiniBrand light={false} /></div>
            <SocialProofChip light={false} />

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-7xl font-extrabold mb-4 text-foreground text-balance leading-[1.05]">
              {renderHeroTitle()}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground mb-3 font-sans leading-relaxed">
              {heroSubtitle}
            </p>

            <Audience light={false} />

            <div className="lg:[&>div]:justify-start"><Guarantees light={false} /></div>

            <div className="lg:[&>div]:!mx-0 lg:[&>div]:justify-start"><HeroCTAs light={false} /></div>
            <Guarantees light={false} mobile />

            <div className="lg:[&>div]:!justify-start"><ScarcityBadge light={false} /></div>
          </div>
        </div>
      </section>
    );
  }

  // ============================ STYLE 1: Classic (default) ============================
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-black">
      {renderSlideshowBackgrounds()}

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white mt-16 min-h-[720px] sm:min-h-[640px]" style={contentParallax}>
        <div className="animate-fade-in-up">
          <MiniBrand />
          <div className="flex justify-center"><SocialProofChip /></div>

          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold mb-4 text-white text-balance drop-shadow-2xl leading-[1.05] tracking-tight">
            {renderHeroTitle()}
          </h1>

          <p className="text-base sm:text-xl text-white/90 max-w-3xl mx-auto mb-3 font-sans drop-shadow">
            {heroSubtitle}
          </p>

          <Audience />
          <Guarantees />
          <HeroCTAs />
          <Guarantees mobile />
          <ScarcityBadge />
        </div>
      </div>

      <button
        onClick={() => scrollTo("tours")}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce p-2 hover:text-accent transition-colors focus:outline-none"
        aria-label={language === 'pt' ? "Rolar para passeios" : "Scroll to tours"}
      >
        <ChevronDown className="w-7 h-7 text-white/70" />
      </button>
    </section>
  );
}
