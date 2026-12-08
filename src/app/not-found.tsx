import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="mt-3 text-xl font-bold">Not found / හමු නොවීය</h1>
      <Link href="/" className="mt-4 inline-block text-brand hover:underline">← Home</Link>
    </div>
  );
}
