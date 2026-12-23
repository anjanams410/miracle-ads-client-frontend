import { Suspense } from "react";
import { PostForm, PostFormSkeleton } from "@/components/post-form";
import { getCategories, getDistricts } from "@/lib/api";

export const metadata = { title: "Post an ad", robots: { index: false } };

export default async function PostPage() {
  const [categories, districts] = await Promise.all([getCategories(), getDistricts()]);
  return (
    <div className="mx-auto max-w-2xl">
      <Suspense fallback={<PostFormSkeleton />}>
        <PostForm categories={categories} districts={districts} />
      </Suspense>
    </div>
  );
}
