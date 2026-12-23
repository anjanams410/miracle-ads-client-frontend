import { PostFormSkeleton } from "@/components/post-form";

export default function Loading() {
  return (
    <div className="mx-auto max-w-2xl">
      <PostFormSkeleton />
    </div>
  );
}
