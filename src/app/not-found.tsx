import Link from "next/link";
import { ChevronLeft, SearchIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <SearchIcon className="mx-auto text-5xl text-faint" />
      <h1 className="mt-3 text-xl font-bold">Not found / හමු නොවීය</h1>
      <Link href="/" className="btn-primary mt-5"><ChevronLeft /> Home / මුල් පිටුව</Link>
    </div>
  );
}
