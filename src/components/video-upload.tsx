"use client";
import { useEffect, useRef, useState } from "react";
import { api, ApiError, type AdVideo } from "@/lib/api";
import { AdVideoPlayer } from "./ad-video";
import { Play, Plus, XIcon } from "./icons";
import { SectionCard } from "./page-ui";
import { useLang } from "./providers";

type Options = { allowed: boolean; max_mb: number; max_seconds: number };
const POLL_MS = 5000;
const TRIES = 4;
const RETRY_MS = 2000;

/** Length in seconds, or null when this browser cannot tell (the server checks again). */
function videoLength(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (v: number | null) => { clearTimeout(timer); URL.revokeObjectURL(url); resolve(v); };
    const timer = setTimeout(() => done(null), 5000);
    el.preload = "metadata";
    el.onloadedmetadata = () => done(Number.isFinite(el.duration) ? el.duration : null);
    el.onerror = () => done(null);
    el.src = url;
  });
}

/** Repeats a request after a dropped connection or server hiccup, but not after a real "no". */
async function withRetry<T>(run: () => Promise<T>, signal: AbortSignal): Promise<T> {
  for (let n = 1; ; n++) {
    try {
      return await run();
    } catch (e) {
      if (signal.aborted || n >= TRIES || (e instanceof ApiError && e.status < 500)) throw e;
      await new Promise((r) => setTimeout(r, RETRY_MS * n));
    }
  }
}

/** Step 3 of the post form: one optional video. Sent in parts; the seller may leave once the upload is done. */
export function VideoUpload({ adId, initial, token, onBusy }: {
  adId: number; initial: AdVideo | null; token: string | null; onBusy: (busy: boolean) => void;
}) {
  const { t } = useLang();
  const [options, setOptions] = useState<Options | null>(null);
  const [video, setVideo] = useState<AdVideo | null>(initial);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const abort = useRef<AbortController | null>(null);
  const path = `/listings/${adId}/video`;

  useEffect(() => {
    api<Options>("/videos/options", { token }).then(setOptions).catch(() => {});
    return () => abort.current?.abort();
  }, [token]);

  const converting = video?.status === "queued" || video?.status === "processing";
  useEffect(() => {
    if (!converting) return;
    const timer = setInterval(() => { api<AdVideo | null>(path, { token }).then(setVideo).catch(() => {}); }, POLL_MS);
    return () => clearInterval(timer);
  }, [converting, path, token]);

  async function upload(file: File | undefined) {
    if (!file || !options) return;
    setError("");
    if (file.size > options.max_mb * 1024 * 1024) return setError(t.videoTooBig.replace("{n}", String(options.max_mb)));
    const seconds = await videoLength(file);
    if (seconds !== null && seconds > options.max_seconds + 1) return setError(t.videoTooLong.replace("{n}", String(options.max_seconds)));
    const { signal } = (abort.current = new AbortController());
    setVideo(null);
    setProgress(0);
    onBusy(true);
    try {
      const { chunk_bytes, chunks } = await api<{ chunk_bytes: number; chunks: number }>(path, {
        method: "POST", token, signal, body: JSON.stringify({ size: file.size }) });
      for (let n = 0; n < chunks; n++) {
        const body = file.slice(n * chunk_bytes, (n + 1) * chunk_bytes);
        await withRetry(() => api<void>(`${path}/chunks/${n}`, {
          method: "PUT", token, signal, body, headers: { "Content-Type": "application/octet-stream" } }), signal);
        setProgress(Math.round(((n + 1) / chunks) * 100));
      }
      setVideo(await withRetry(() => api<AdVideo>(`${path}/finish`, { method: "POST", token, signal }), signal));
    } catch (e) {
      if (!signal.aborted) setError(e instanceof ApiError ? e.message : t.videoFailed);
    } finally {
      setProgress(null);
      onBusy(false);
    }
  }

  async function remove() {
    setError("");
    try {
      await api<void>(path, { method: "DELETE", token });
      setVideo(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const has = converting || video?.status === "ready";
  if (!options || (!options.allowed && !has)) return null;
  const help = t.videoHelp.replace("{s}", String(options.max_seconds)).replace("{mb}", String(options.max_mb));
  const problem = error || (video?.status === "failed" ? video.error || t.videoFailed : "");
  return (
    <SectionCard icon={<Play />} title={t.videoTitle} description={help}>
      {progress !== null ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t.videoUploading} {progress}%</p>
          <div role="progressbar" aria-label={t.videoUploading} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}
               className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-brand-2 transition-all" style={{ width: `${Math.max(progress, 3)}%` }} />
          </div>
          <p className="text-xs text-faint">{t.videoStay}</p>
        </div>
      ) : has ? (
        <div className="space-y-3">
          {converting
            ? <p role="status" className="animate-pulse rounded-lg bg-brand-soft p-4 text-sm">{t.videoConverting}</p>
            : <AdVideoPlayer video={video!} title="" />}
          <button type="button" onClick={remove} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-danger hover:underline"><XIcon />{t.videoRemove}</button>
        </div>
      ) : (
        <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-muted/40 p-4 text-center text-sm text-faint transition focus-within:border-brand-2 hover:border-brand-2 hover:bg-brand-soft hover:text-link">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-xl shadow-sm"><Plus /></span>
          {t.videoAdd}
          <input type="file" accept="video/mp4,video/quicktime,video/webm,video/3gpp,.mov,.mp4" className="sr-only"
                 onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      )}
      {problem && <p role="alert" className="mt-3 rounded-lg bg-danger/10 p-3 text-sm text-danger">{problem}</p>}
    </SectionCard>
  );
}
