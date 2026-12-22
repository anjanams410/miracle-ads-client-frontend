// One hue per category, so lists are easy to scan and the UI is not blue everywhere.
// Classes are written out in full so Tailwind can see them.
export type CatStyle = { text: string; soft: string; solid: string };

const STYLES: Record<string, CatStyle> = {
  jobs: { text: "text-cat-jobs", soft: "bg-cat-jobs-soft", solid: "bg-cat-jobs" },
  vehicles: { text: "text-cat-vehicles", soft: "bg-cat-vehicles-soft", solid: "bg-cat-vehicles" },
  property: { text: "text-cat-property", soft: "bg-cat-property-soft", solid: "bg-cat-property" },
};
const FALLBACK: CatStyle = { text: "text-brand-2", soft: "bg-brand-soft", solid: "bg-brand" };

export const catStyle = (slug: string | null | undefined): CatStyle => (slug && STYLES[slug]) || FALLBACK;
