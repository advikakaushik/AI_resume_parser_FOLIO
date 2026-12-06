import UploadBox from '../components/UploadBox'

const STEPS = [
  {
    n: '01',
    title: 'Upload the résumé',
    body: 'Any PDF résumé. Sections are pulled out automatically — no forms to fill in.',
  },
  {
    n: '02',
    title: 'Scan the profile',
    body: 'Experience, projects and skills on one page. Click a skill to see exactly where it was used.',
  },
  {
    n: '03',
    title: 'Ask, then decide',
    body: 'Ask follow-up questions in plain English, jot notes, and mark the candidate Shortlist, Maybe or Pass.',
  },
]

export default function Landing() {
  return (
    <div className="flex min-h-screen flex-col px-6">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between py-6">
        <span className="font-serif text-lg italic text-ink">Folio</span>
        <span className="eyebrow">For recruiters &amp; hiring teams</span>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 border-t border-rule">
        <div className="grid items-center gap-16 py-16 md:grid-cols-[1.1fr_1fr] md:py-20">
          <section className="fade-in">
            <p className="eyebrow mb-6">Candidate screening</p>
            <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Screen a candidate
              <br />
              <span className="italic text-ink-2">in minutes, not pages.</span>
            </h1>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-ink-2">
              Turn a résumé into a clear, scannable profile — then ask it questions the way you
              would in a phone screen.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-ink-2">
              {[
                'See which skills are backed by real projects or roles',
                'Ask about any project or job with one click',
                'Keep your notes and verdict next to the profile',
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="text-accent">—</span>
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <section className="fade-in [animation-delay:120ms]">
            <UploadBox />
          </section>
        </div>

        <ol className="grid border-t border-rule md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              className={`group py-8 transition-colors md:px-6 md:hover:bg-white/50 ${
                i > 0 ? 'border-t border-rule md:border-l md:border-t-0' : 'md:pl-0'
              }`}
            >
              <span className="font-serif text-sm italic text-muted transition-colors group-hover:text-accent">{s.n}</span>
              <p className="mt-2 font-serif text-xl text-ink">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </main>

      <footer className="mx-auto w-full max-w-5xl border-t border-rule py-6 text-xs text-muted">
        Accepts PDF files up to 10 MB. Answers are based only on the uploaded résumé.
      </footer>
    </div>
  )
}
