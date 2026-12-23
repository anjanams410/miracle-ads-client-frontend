"use client";
import { useEffect, useRef, useState } from "react";
import type { AdVideo } from "@/lib/api";
import { Play } from "./icons";
import { useLang } from "./providers";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * An ad's video. Only the cover picture loads with the page; the video (and hls.js) load on the first tap, so
 * nobody pays data for a video they don't watch. HLS then picks 360p or 720p to match the connection.
 */
export function AdVideoPlayer({ video, title }: { video: AdVideo; title: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const { hls_url, mp4_url, poster_url } = video;

  useEffect(() => {
    const el = ref.current;
    if (!open || !el || !hls_url || !mp4_url) return;
    let gone = false;
    let stop = () => {};
    const play = () => { el.play().catch(() => {}); }; // blocked autoplay: the controls are there
    const playPlainFile = () => { el.src = mp4_url; play(); };
    (async () => {
      const { default: Hls } = await import("hls.js/light");
      if (gone) return;
      if (Hls.isSupported()) {
        // No worker: our security policy does not allow blob: scripts, and one-minute clips don't need it.
        const hls = new Hls({ enableWorker: false, capLevelToPlayerSize: true });
        stop = () => hls.destroy();
        hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) { hls.destroy(); playPlainFile(); } });
        hls.on(Hls.Events.MANIFEST_PARSED, play);
        hls.loadSource(hls_url);
        hls.attachMedia(el);
      } else if (el.canPlayType("application/vnd.apple.mpegurl")) { // iPhone
        el.src = hls_url;
        play();
      } else playPlainFile();
    })().catch(() => { if (!gone) playPlainFile(); });
    return () => { gone = true; stop(); };
  }, [open, hls_url, mp4_url]);

  if (!hls_url || !mp4_url) return null;
  const box = "relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-black";
  if (open) {
    return (
      <div className={box}>
        <video ref={ref} controls playsInline poster={poster_url ?? undefined} aria-label={`${t.video}: ${title}`} className="h-full w-full" />
      </div>
    );
  }
  return (
    <button type="button" onClick={() => setOpen(true)} aria-label={`${t.playVideo}: ${title}`} className={`${box} group`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {poster_url && <img src={poster_url} alt="" loading="lazy" className="h-full w-full object-contain" />}
      <span className="absolute flex h-16 w-16 items-center justify-center rounded-full bg-black/65 text-3xl text-white transition group-hover:scale-105 group-hover:bg-black/80"><Play /></span>
      {!!video.duration && <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white">{clock(video.duration)}</span>}
    </button>
  );
}
