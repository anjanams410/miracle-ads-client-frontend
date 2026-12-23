// Types and fetch helpers for the classifieds API.
export type Label = { en: string; si: string };
export type FieldOption = { value: string; label: Label };
export type Field = {
  key: string;
  type: "text" | "int" | "select" | "date";
  label: Label;
  required?: boolean;
  filter?: boolean;
  options?: FieldOption[];
  min?: number;
  max?: number;
  only_in?: string[];
  not_in?: string[];
  /** Known values offered while typing (text fields). */
  suggest?: string[];
  /** Suggestions that depend on another field, e.g. models by make: { make: { Toyota: [...] } }. */
  suggest_by?: Record<string, Record<string, string[]>>;
  /** A second unit the form accepts; the value is stored in the base unit (value × factor). */
  alt_unit?: { label: Label; base_label: Label; factor: number };
};
export type Subcategory = { slug: string; label: Label; title_hint?: Label };
export type Category = {
  slug: string;
  label: Label;
  price_label: Label;
  title_hint?: Label;
  subcategories: Subcategory[];
  fields: Field[];
};
export type District = { slug: string; label: Label; province: string };

export type ListingCard = {
  id: number;
  slug: string;
  category: string;
  subcategory: string;
  title: string;
  price: number | null;
  price_negotiable: boolean;
  district: string;
  city: string | null;
  attributes: Record<string, string | number>;
  status: string;
  reject_reason?: string | null;
  is_top: boolean;
  published_at: string | null;
  created_at: string;
  thumb_url: string | null;
};
export type AdVideo = {
  status: "uploading" | "queued" | "processing" | "ready" | "failed";
  error: string | null; duration: number | null; width: number | null; height: number | null;
  /** Set once ready: streaming playlist (quality follows the connection), plain 360p file, cover picture. */
  hls_url: string | null; mp4_url: string | null; poster_url: string | null;
};
export type Listing = Omit<ListingCard, "thumb_url"> & {
  description: string;
  contact_phone: string;
  views: number;
  expires_at: string | null;
  images: { id: number; url: string; thumb_url: string }[];
  video: AdVideo | null;
  seller: { id: number; name: string; member_since: string };
};
export type Page = { items: ListingCard[]; total: number; page: number; page_size: number };
export type SellerProfile = { id: number; name: string; member_since: string; live_ads: number; listings: Page };
export type MyPayment = {
  id: number; listing_id: number; listing_title: string; package_name: string; package_kind: string; package_days: number;
  amount_lkr: number; method: string; reference: string | null; status: "pending" | "confirmed" | "rejected";
  reject_reason: string | null; receipt_no: string | null; created_at: string; decided_at: string | null;
  buyer_name: string; buyer_phone: string;
};

export type User = {
  id: number; name: string; phone: string | null; email: string | null; phone_verified: boolean;
  role: string; created_at: string;
};

/** Base URL: server-side rendering can use the internal Docker address. */
export function apiBase(): string {
  if (typeof window === "undefined") {
    return process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  }
  return process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function errorMessage(body: unknown, status: number): string {
  const detail = (body as { detail?: unknown })?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) {
    const d = detail[0];
    const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : "";
    return `${field ? field + ": " : ""}${String(d.msg).replace(/^Value error, /, "")}`;
  }
  return `Request failed (${status})`;
}

export async function api<T>(path: string, init: RequestInit & { token?: string | null } = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.token) headers.set("Authorization", `Bearer ${init.token}`);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  const res = await fetch(apiBase() + path, { ...init, headers });
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, errorMessage(body, res.status));
  return body as T;
}

// Server-side cached reads
export const getCategories = () => api<Category[]>("/meta/categories", { next: { revalidate: 300 } });
export const getDistricts = () => api<District[]>("/meta/districts", { next: { revalidate: 3600 } });
export const getCounts = () =>
  api<Record<string, { total: number; subcategories: Record<string, number> }>>("/meta/counts", {
    next: { revalidate: 60 },
  });

export type BannerSlotName = "search_top" | "search_infeed" | "ad_sidebar" | "seller_top";
export type Banner = {
  id: number;
  click_path: string;
  alt: Label;
  images: Partial<Record<"desktop" | "mobile" | "desktop_si" | "mobile_si", string>>;
};

/** One banner for a page slot, or null. Never breaks the page: any error just means "no banner". */
export function getBanner(slot: BannerSlotName, category?: string, subcategory?: string): Promise<Banner | null> {
  const q = new URLSearchParams({ slot });
  if (category) q.set("category", category);
  if (category && subcategory) q.set("subcategory", subcategory);
  return api<Banner | null>(`/banners?${q}`, { next: { revalidate: 60 } }).catch(() => null);
}
