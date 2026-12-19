export function Hero() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-line bg-ink p-8 md:p-12">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="relative max-w-3xl">
        <p className="eyebrow">Techground · Build for techies, by techies</p>
        <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-ivory md:text-6xl">
          Skip the PDF.<br />
          <span className="text-orange">Say what you want.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-grey">
          A voice-first job shortlister. Tell the recruiter your role, get live hirist matches, and finish a
          technical screen that ends in a scorecard.
        </p>
      </div>
    </section>
  )
}

export function IdlePrompt() {
  return (
    <section className="grid gap-4 md:grid-cols-3">
      {[
        ['01', 'Tell us who you are', 'Role, years, skills, city.'],
        ['02', 'Pick a live match', 'Five real hirist jobs, ranked.'],
        ['03', 'Get your Fit Score', 'A project and a 3-question drill.'],
      ].map(([n, t, d]) => (
        <div key={n} className="panel p-6">
          <p className="font-mono text-xs text-orange">{n}</p>
          <h3 className="mt-3 font-display text-lg font-semibold text-ivory">{t}</h3>
          <p className="mt-1 text-sm text-grey">{d}</p>
        </div>
      ))}
    </section>
  )
}
