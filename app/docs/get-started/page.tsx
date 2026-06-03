import Link from 'next/link';

export default function GetStartedPage() {
  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:px-8 lg:px-10">
        <div className="rounded-[32px] border border-white/10 bg-slate-950/90 p-10 shadow-[0_40px_120px_rgba(15,23,42,0.35)]">
          <h1 className="text-4xl font-semibold">Get Started with the LLM Trading Wiki</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-300">
            This application combines a modern trading dashboard design with a knowledge base built from markdown content. Use the knowledge explorer to browse concepts, entities, summaries, and syntheses generated from your research notes.
          </p>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold text-white">How it works</h2>
              <ul className="mt-4 space-y-3 text-slate-300">
                <li>• The homepage renders a hero section and a knowledge base explorer.</li>
                <li>• Wiki index data is parsed from <code className="rounded bg-slate-800 px-1 py-0.5">wiki/index.md</code>.</li>
                <li>• Individual markdown pages are loaded dynamically through the API.</li>
                <li>• Search and section navigation let you browse the knowledge base quickly.</li>
              </ul>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold text-white">Next steps</h2>
              <ul className="mt-4 space-y-3 text-slate-300">
                <li>• Edit or add wiki pages in the <code className="rounded bg-slate-800 px-1 py-0.5">wiki/</code> folder.</li>
                <li>• Add new sections or pages to <code className="rounded bg-slate-800 px-1 py-0.5">wiki/index.md</code>.</li>
                <li>• Expand the app UI with filters, tagging, or analytics panels.</li>
                <li>• Use the live preview at <code className="rounded bg-slate-800 px-1 py-0.5">http://127.0.0.1:3000/</code>.</li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/" className="rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">
              Back to dashboard
            </Link>
            <Link href="/#how-it-works" className="rounded-full border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-indigo-400/30">
              Explore the knowledge base
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
