import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog';

export interface Item {
  title: string;
  thumb: string;
  /** Full-size picture, or the YouTube page for a video. Works as a plain link before scripts load. */
  href: string;
  video?: string;
}

function Grid({ items, offset, onOpen }: { items: Item[]; offset: number; onOpen: (i: number) => void }) {
  return (
    <ul className="grid grid-flow-dense grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((item, i) => (
        <li key={item.href} className={!item.video && i % 11 === 0 ? 'col-span-2 row-span-2' : undefined}>
          <a
            href={item.href}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onOpen(offset + i);
            }}
            className="group relative block h-full overflow-hidden rounded-md bg-muted"
          >
            <img
              src={item.thumb}
              alt={item.title}
              width={640}
              height={item.video ? 360 : 480}
              loading="lazy"
              decoding="async"
              className={`size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${item.video ? 'aspect-video' : 'aspect-[4/3]'}`}
            />
            {item.video && (
              <span className="absolute inset-0 grid place-items-center" aria-hidden>
                <span className="grid size-12 place-items-center rounded-full bg-background/85 text-foreground transition-transform duration-300 ease-out group-hover:scale-110">
                  <Play className="size-5 translate-x-px" />
                </span>
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Gallery({ photos, videos }: { photos: Item[]; videos: Item[] }) {
  const items = [...photos, ...videos];
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const item = items[at];
  const go = (by: number) => setAt((i) => (i + by + items.length) % items.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  const show = (i: number) => {
    setAt(i);
    setOpen(true);
  };
  const [position, total, kind] = at < photos.length ? [at + 1, photos.length, 'Photo'] : [at - photos.length + 1, videos.length, 'Video'];

  return (
    <>
      <h2 className="mb-6 text-3xl font-bold tracking-tight">Photos</h2>
      <Grid items={photos} offset={0} onOpen={show} />
      <h2 id="videos" className="mt-20 mb-6 text-3xl font-bold tracking-tight">Videos</h2>
      <Grid items={videos} offset={photos.length} onOpen={show} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] grid-rows-[minmax(0,1fr)_auto] sm:max-w-[min(80rem,calc(100%-2rem))]"
        >
          <div className="relative min-h-0">
            {item.video ? (
              <iframe
                key={item.video}
                src={`https://www.youtube-nocookie.com/embed/${item.video}`}
                title={item.title}
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 m-auto aspect-video max-h-full w-full rounded-md"
              />
            ) : (
              <img key={item.href} src={item.href} alt="" className="absolute inset-0 size-full animate-in object-contain duration-300 fade-in-0" />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div aria-live="polite" className="min-w-0 flex-1 basis-60">
              <DialogTitle className="leading-snug">{item.title}</DialogTitle>
              <p className="mt-0.5 text-muted-foreground tabular-nums">
                {kind} {position} of {total}
              </p>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon-lg" onClick={() => go(-1)} aria-label="Previous"><ChevronLeft aria-hidden /></Button>
              <Button variant="ghost" size="icon-lg" onClick={() => go(1)} aria-label="Next"><ChevronRight aria-hidden /></Button>
              <DialogClose render={<Button variant="ghost" size="icon-lg" aria-label="Close" />}><X aria-hidden /></DialogClose>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
