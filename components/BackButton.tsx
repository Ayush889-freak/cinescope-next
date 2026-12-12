
"use client";

import { useRouter } from "next/navigation";

export default function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => {
        if (window.history.length > 1) {
          router.back();
        } else {
          router.push("/");
        }
      }}
      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/20 bg-black/60 px-5 py-3 text-sm font-bold text-white shadow-lg backdrop-blur-md transition hover:border-amber-400 hover:text-amber-400"
    >
      ← Go Back
    </button>
  );
}
