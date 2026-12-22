import type { Metadata } from "next";
import { SavedList } from "@/components/saved-list";
import { getCategories, getDistricts } from "@/lib/api";

export const metadata: Metadata = { title: "Saved ads", robots: { index: false, follow: false } };

export default async function SavedPage() {
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  return <SavedList categories={categories} districts={districts} />;
}
