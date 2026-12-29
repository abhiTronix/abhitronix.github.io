import { type CSSProperties, type KeyboardEvent, type MouseEvent, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';

export interface Item {
  title: string;
  /** Shown in the reel. */
  image: { src: string; width: number; height: number };
  /** Shown in the strip below it. */
  thumb: string;
  /** Full-size picture, or the YouTube page for a video. Works as a plain link before scripts load. */
  href: string;
  video?: string;
}

// The progress line is a wave like the ones on the blog, amber to blue like every line on the site
const wave = `M${Array.from({ length: 241 }, (_, i) => {
  const t = i / 240;
  return `${(t * 1000).toFixed(1)} ${(20 - 9 * Math.sin(t * 74) - 6 * Math.sin(t * 163 + 1)).toFixed(1)}`;
}).join('L')}`;

const middle = (box: HTMLElement, child: HTMLElement) => child.offsetLeft - (box.clientWidth - child.clientWidth) / 2;

export default function Gallery({ items, kind }: { items: Item[]; kind: 'Photo' | 'Video' }) {
  const reel = useRef<HTMLUListElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  /** Slide the reel is gliding to. Slides it passes on the way do not count. */
  const goal = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const item = items[at];
  const plural = `${kind}s`;

  // The slide that crosses the middle of the reel is the current one
  useEffect(() => {
    setReady(true);
    const slides = [...reel.current!.children];
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = slides.indexOf(e.target);
          if (e.isIntersecting && (goal.current === null || goal.current === i)) {
            goal.current = null;
            setAt(i);
          }
        }
      },
      { root: reel.current, rootMargin: '0px -50% 0px -50%' },
    );
    for (const slide of slides) seen.observe(slide);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    setPlaying(false);
    const box = strip.current!;
    box.scrollTo({ left: middle(box, box.children[at] as HTMLElement), behavior: 'smooth' });
  }, [at]);

  function go(to: number, smooth = true) {
    const i = (to + items.length) % items.length;
    const box = reel.current!;
    goal.current = i;
    setAt(i);
    const calm = !smooth || Math.abs(i - at) > 8 || matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({ left: middle(box, box.children[i] as HTMLElement), behavior: calm ? 'instant' : 'smooth' });
    // Keep the keyboard on the slide being looked at
    if (box.contains(document.activeElement)) box.children[i].querySelector('a')?.focus({ preventScroll: true });
  }

  // Also gets keys pressed in the full-screen view, which React treats as part of this component
  function onKeyDown(e: KeyboardEvent) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    go(at + by, !open);
  }

  function pick(e: MouseEvent, i: number) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (i !== at) go(i);
    else if (item.video) setPlaying(true);
    else setOpen(true);
  }

  const steps = (
    <>
      <Button variant="secondary" size="icon-lg" onClick={() => go(at - 1, !open)} aria-label={`Previous ${kind.toLowerCase()}`}><ChevronLeft aria-hidden /></Button>
      <Button variant="secondary" size="icon-lg" onClick={() => go(at + 1, !open)} aria-label={`Next ${kind.toLowerCase()}`}><ChevronRight aria-hidden /></Button>
    </>
  );
  const position = `${kind} ${at + 1} of ${items.length}`;

  return (
    <div role="group" aria-roledescription="carousel" aria-label={plural} onKeyDown={onKeyDown} data-ready={ready || undefined}>
      <ul ref={reel} className="reel no-scrollbar" onPointerDown={() => (goal.current = null)} onWheel={() => (goal.current = null)}>
        {items.map((it, i) => (
          <li key={it.href} style={{ aspectRatio: `${it.image.width} / ${it.image.height}`, '--ratio': it.image.width / it.image.height } as CSSProperties}>
            <div className="reel-card group relative size-full overflow-hidden rounded-xl bg-muted">
              {playing && i === at ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${it.video}?autoplay=1`}
                  title={it.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  className="size-full"
                />
              ) : (
                <a href={it.href} onClick={(e) => pick(e, i)} tabIndex={ready && i !== at ? -1 : undefined} className="block size-full -outline-offset-4">
                  <img src={it.image.src} alt={it.title} width={it.image.width} height={it.image.height} loading="lazy" decoding="async" draggable={false} className="size-full object-cover" />
                  <span
                    aria-hidden
                    className={
                      it.video
                        ? 'absolute inset-0 m-auto grid size-18 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out group-hover:scale-110'
                        : 'absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-background/85 opacity-0 transition-opacity duration-200 group-hover:opacity-100 max-sm:opacity-100'
                    }
                  >
                    {it.video ? <Play className="size-7 translate-x-0.5" fill="currentColor" /> : <Maximize2 className="size-4.5" />}
                  </span>
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="wrap mt-7 flex items-start justify-between gap-6">
        <div aria-live="polite" className="min-h-18">
          <p className="max-w-[44ch] text-lg leading-snug font-bold tracking-tight text-balance sm:text-xl">{item.title}</p>
          <p className="mt-1 text-muted-foreground tabular-nums">{position}</p>
        </div>
        <div className="flex shrink-0 gap-2">{steps}</div>
      </div>

      <div className="wrap mt-4" aria-hidden>
        <svg viewBox="0 0 1000 40" preserveAspectRatio="none" fill="none" className="h-8 w-full">
          <defs>
            <linearGradient id={`track-${kind}`} gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0">
              <stop stopColor="var(--warm)" />
              <stop offset="1" stopColor="var(--cool)" />
            </linearGradient>
          </defs>
          <path d={wave} stroke="var(--border)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path
            d={wave}
            stroke={`url(#track-${kind})`}
            strokeWidth="2.25"
            vectorEffect="non-scaling-stroke"
            style={{ clipPath: `inset(-50% ${(1 - (at + 1) / items.length) * 100}% -50% 0)`, transition: 'clip-path 500ms var(--ease-out)' }}
          />
        </svg>
        <ul ref={strip} className="no-scrollbar relative mt-3 flex gap-2 overflow-x-auto p-1">
          {items.map((it, i) => (
            <li key={it.href} className="shrink-0">
              <button
                type="button"
                tabIndex={-1}
                onClick={() => go(i)}
                className={`block h-14 overflow-hidden rounded-md outline-2 outline-offset-2 transition-opacity duration-300 ${it.video ? 'aspect-video' : 'aspect-[4/3]'} ${i === at ? 'opacity-100 outline-warm' : 'opacity-45 outline-transparent hover:opacity-100'}`}
              >
                <img src={it.thumb} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {kind === 'Photo' && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            showCloseButton={false}
            aria-describedby={undefined}
            className="h-dvh max-w-full grid-rows-[minmax(0,1fr)_auto] rounded-none bg-background p-3 ring-0 sm:max-w-full sm:p-5"
          >
            <div className="relative min-h-0">
              <img key={item.href} src={item.href} alt="" className="absolute inset-0 size-full animate-in object-contain duration-300 fade-in-0" />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
              <div aria-live="polite" className="min-w-0 flex-1 basis-60">
                <DialogTitle className="text-base leading-snug">{item.title}</DialogTitle>
                <p className="mt-0.5 text-muted-foreground tabular-nums">{position}</p>
              </div>
              <div className="flex gap-2">
                {steps}
                <DialogClose render={<Button variant="secondary" size="icon-lg" aria-label="Close" />}><X aria-hidden /></DialogClose>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
