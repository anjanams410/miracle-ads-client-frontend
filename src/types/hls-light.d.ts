// The small hls.js build (no subtitles, no DRM) has the same API but ships no types of its own.
declare module "hls.js/light" {
  export * from "hls.js";
  export { default } from "hls.js";
}
