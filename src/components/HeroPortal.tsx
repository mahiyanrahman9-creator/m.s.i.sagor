import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, MessageCircle } from 'lucide-react';
import { STORE_INFO, buildWhatsAppUrl } from '../data/products';

interface HeroPortalProps {
  onEnter: () => void;
}

export function HeroPortal({ onEnter }: HeroPortalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const handleEnter = () => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(() => {
      onEnter();
    }, 390);
  };

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced && videoRef.current) {
      videoRef.current.pause();
      setIsPaused(true);
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && !isExiting) {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === 'A' || target.tagName === 'BUTTON')) {
          return;
        }
        event.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_INFO.name}, I would like to inquire about your latest gadgets.`
  );

  return (
    <section
      aria-label={`${STORE_INFO.name} welcome portal`}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-white ${
        isExiting ? 'animate-portal-exit pointer-events-none' : ''
      }`}
    >
      {/* Full-bleed uploaded particle tunnel animation */}
      <video
        ref={videoRef}
        src={STORE_INFO.heroVideoUrl}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Luminous radial scrim so the dark ink typography has sharp WCAG contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 34%, rgba(255,255,255,0.18) 68%, rgba(244,248,253,0.45) 100%)',
        }}
      />

      {/* Subtle top edge bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-6 sm:px-10">
        <span className="font-display text-sm font-semibold tracking-tight text-[#0C1322] whitespace-nowrap shrink-0">
          {STORE_INFO.name}
        </span>
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPaused ? 'Play background animation' : 'Pause background animation'}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#DCE4F0] bg-white/85 px-3.5 text-xs font-medium text-[#334155] backdrop-blur-sm transition-colors hover:border-[#B9C8DC] hover:text-[#0C1322] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{isPaused ? 'Play Motion' : 'Pause Motion'}</span>
        </button>
      </div>

      {/* Centered focal portal entry */}
      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
        <p className="animate-portal-in mb-4 text-xs font-medium tracking-wide text-[#4B586E]">
          <span>Flagship Gadget House</span>
          <span className="mx-2 text-[#94A3B8]" aria-hidden="true">·</span>
          <span>{STORE_INFO.location}</span>
        </p>

        <h1 className="animate-portal-in font-display text-[clamp(2.75rem,6.5vw,5rem)] leading-[1.03] font-bold tracking-[-0.03em] text-[#0C1322]">
          {STORE_INFO.name}
        </h1>

        <p className="animate-portal-delay-1 mt-5 max-w-lg text-base leading-relaxed text-[#334155] sm:text-lg">
          Precision audio, titanium wearables, high-wattage power systems, and everyday workspace instruments.
        </p>

        <div className="animate-portal-delay-2 mt-9 flex flex-col items-center gap-3.5">
          <button
            type="button"
            onClick={handleEnter}
            className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-lg bg-[#0B63CE] px-9 py-3.5 text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(11,99,206,0.55)] transition-all duration-200 hover:bg-[#084EA6] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Enter Store</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>

          <p className="text-xs font-medium text-[#4B586E]">
            Press{' '}
            <kbd className="mx-1 rounded border border-[#CBD5E1] bg-white/90 px-2 py-0.5 font-mono text-[11px] font-medium text-[#0C1322] shadow-xs">
              Enter
            </kbd>{' '}
            to open storefront
          </p>
        </div>
      </div>

      {/* Clean bottom utility strip */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F2]/80 bg-white/60 px-6 py-4 text-xs text-[#4B586E] backdrop-blur-sm sm:px-10">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 font-medium text-[#0C1322] transition-colors hover:text-[#0B63CE] whitespace-nowrap shrink-0"
        >
          <MessageCircle className="h-4 w-4 text-[#0B63CE]" />
          <span>WhatsApp</span>
          <span className="font-mono tabular-nums text-[#4B586E]">{STORE_INFO.whatsappDisplay}</span>
        </a>

        <div className="flex items-center gap-2 text-[#4B586E]">
          <span>bKash · Nagad · Card · Cash on Delivery</span>
        </div>
      </div>
    </section>
  );
}
