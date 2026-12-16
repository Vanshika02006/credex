export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Coming soon</p>
      <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
        Your LLM bill is probably too high.
      </h1>
      <p className="text-lg text-zinc-700">
        Describe your workload and see, in seconds, which cheaper models, caching and batch pricing
        would cut your monthly API spend. No login required.
      </p>
    </main>
  );
}
