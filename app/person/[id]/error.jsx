
"use client";

export default function Error({ error, reset }) {
  return (
    <main className="min-h-screen bg-[#080f20] text-white flex flex-col items-center justify-center px-6 text-center">
      <p className="text-yellow-400 font-bold tracking-widest mb-4">
        SOMETHING WENT WRONG
      </p>

      <h1 className="text-4xl font-bold mb-4">
        Couldn't load this profile
      </h1>

      <p className="text-slate-400 mb-8">
        {error?.message || "An unexpected error occurred. Please try again."}
      </p>

      <button
        onClick={() => reset()}
        className="rounded-lg bg-yellow-400 px-6 py-3 font-semibold text-black hover:bg-yellow-300"
      >
        Try Again
      </button>
    </main>
  );
}
