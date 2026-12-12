
export default function Loading() {
  return (
    <main className="min-h-screen bg-[#080f20] text-white px-6 py-16">
      <div className="mx-auto max-w-6xl animate-pulse">
        <div className="h-5 w-32 rounded bg-slate-700 mb-10" />

        <div className="flex flex-col md:flex-row gap-8">
          <div className="w-52 h-72 rounded-xl bg-slate-700" />

          <div className="flex-1 space-y-5">
            <div className="h-10 w-64 rounded bg-slate-700" />
            <div className="h-5 w-40 rounded bg-slate-700" />
            <div className="h-4 w-full max-w-2xl rounded bg-slate-700" />
            <div className="h-4 w-full max-w-xl rounded bg-slate-700" />
            <div className="h-4 w-full max-w-lg rounded bg-slate-700" />
          </div>
        </div>

        <div className="h-8 w-48 rounded bg-slate-700 mt-14 mb-6" />

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-5">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[2/3] rounded-lg bg-slate-700" />
              <div className="h-4 rounded bg-slate-700" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
