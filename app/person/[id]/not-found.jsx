
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#080f20] text-white flex flex-col items-center justify-center px-6 text-center">
      <p className="text-yellow-400 font-bold tracking-widest mb-4">
        404 — NOT FOUND
      </p>

      <h1 className="text-4xl font-bold mb-4">
        Actor not found
      </h1>

      <p className="text-slate-400 mb-8">
        We couldn't find the profile you're looking for.
      </p>

      <Link
        href="/"
        className="rounded-lg bg-yellow-400 px-6 py-3 font-semibold text-black hover:bg-yellow-300"
      >
        Back to CineScope
      </Link>
    </main>
  );
}
