import { useMemo, useState } from 'react'
import type { CandidateProfile, Experience, Project } from '../types'
import { getSections } from '../lib/sections'

const norm = (s: string | null | undefined) => (s || '').toLowerCase()

function entryMatches(skill: string, tags: string[], ...text: (string | null)[]) {
  const f = norm(skill)
  return tags.some((t) => norm(t) === f) || text.some((t) => norm(t).includes(f))
}

const expMatches = (skill: string, e: Experience) =>
  entryMatches(skill, e.skills_used, e.description, e.role)
const projMatches = (skill: string, p: Project) => entryMatches(skill, p.tech_stack, p.description, p.name)

// ---------------------------------------------------------------------------

function Section({
  id,
  title,
  aside,
  children,
}: {
  id: string
  title: string
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-rule py-10">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 className="font-serif text-2xl text-ink">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

function Entry({
  title,
  meta,
  aside,
  description,
  tags,
  href,
  dimmed,
  highlighted,
  activeSkill,
  onTagClick,
  onAsk,
}: {
  title: string | null
  meta?: string | null
  aside?: string | null
  description?: string | null
  tags: string[]
  href?: string | null
  dimmed: boolean
  highlighted: boolean
  activeSkill: string | null
  onTagClick: (t: string) => void
  onAsk: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const long = (description?.length || 0) > 240

  return (
    <article
      className={`group relative border border-transparent p-5 -mx-5 transition-all duration-300 hover:border-rule hover:bg-white/60 ${
        dimmed ? 'opacity-35 hover:opacity-100' : ''
      } ${highlighted ? 'bg-highlight/50' : ''}`}
      style={highlighted ? { borderLeftColor: 'var(--color-accent)', borderLeftWidth: 2 } : undefined}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-serif text-xl text-ink">
          {href ? (
            <a href={href} target="_blank" rel="noreferrer" className="link">
              {title} <span className="text-sm">↗</span>
            </a>
          ) : (
            title
          )}
          {meta && <span className="italic text-muted"> — {meta}</span>}
        </h3>
        {aside && (
          <span className="border border-rule bg-paper px-2 py-0.5 text-xs tabular-nums text-ink-2">{aside}</span>
        )}
      </div>

      {description && (
        <div className="mt-2">
          <p className={`text-[15px] leading-relaxed text-ink-2 ${long && !expanded ? 'line-clamp-3' : ''} print-full`}>
            {description}
          </p>
          {long && (
            <button
              onClick={() => setExpanded((v) => !v)}
              className="no-print mt-1 text-xs text-muted underline decoration-rule underline-offset-4 hover:text-ink hover:decoration-ink"
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((t, i) => (
              <button
                key={i}
                onClick={() => onTagClick(t)}
                aria-pressed={norm(activeSkill) === norm(t)}
                className="tag py-0.5! text-xs!"
                title={`Filter by ${t}`}
              >
                {t}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <button
          onClick={onAsk}
          className="no-print text-sm text-ink-2 transition-all hover:text-ink md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
        >
          Ask about this →
        </button>
      </div>
    </article>
  )
}

// ---------------------------------------------------------------------------

interface Props {
  profile: CandidateProfile
  activeSkill: string | null
  setActiveSkill: (s: string | null) => void
  onAsk: (question: string) => void
}

export default function ProfileSections({ profile, activeSkill, setActiveSkill, onAsk }: Props) {
  const [skillQuery, setSkillQuery] = useState('')
  const awards = [...profile.certifications, ...profile.achievements]
  const sections = getSections(profile)
  const toggleSkill = (s: string) => setActiveSkill(norm(activeSkill) === norm(s) ? null : s)

  // How many entries back up each skill — tells a recruiter what's evidenced vs. just listed.
  const evidence = useMemo(() => {
    const all = [...profile.work_experience, ...profile.internships]
    const map = new Map<string, number>()
    for (const s of profile.technical_skills) {
      map.set(
        s,
        all.filter((e) => expMatches(s, e)).length + profile.projects.filter((p) => projMatches(s, p)).length,
      )
    }
    return map
  }, [profile])

  const visibleSkills = profile.technical_skills.filter((s) => norm(s).includes(norm(skillQuery)))
  const matchCount = activeSkill
    ? [...profile.work_experience, ...profile.internships].filter((e) => expMatches(activeSkill, e)).length +
      profile.projects.filter((p) => projMatches(activeSkill, p)).length
    : 0

  const renderExperience = (items: Experience[], kind: string) => (
    <div className="space-y-2">
      {items.map((e, i) => {
        const hit = activeSkill ? expMatches(activeSkill, e) : false
        return (
          <Entry
            key={i}
            title={e.role || e.company}
            meta={e.role ? e.company : null}
            aside={e.duration}
            description={e.description}
            tags={e.skills_used}
            dimmed={!!activeSkill && !hit}
            highlighted={hit}
            activeSkill={activeSkill}
            onTagClick={toggleSkill}
            onAsk={() =>
              onAsk(
                `Tell me more about the candidate's ${kind} as ${e.role || 'a team member'}${
                  e.company ? ` at ${e.company}` : ''
                }. What did they do and what impact did they have?`,
              )
            }
          />
        )
      })}
    </div>
  )

  return (
    <div>
      {/* ------------------------------------------------ Overview */}
      <header id="overview" className="fade-in scroll-mt-24 pb-10">
        <p className="eyebrow mb-4">Candidate profile</p>
        <h1 className="font-serif text-5xl font-normal leading-tight tracking-tight text-ink sm:text-6xl">
          {profile.name || 'Candidate'}
        </h1>
        {profile.professional_summary && (
          <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-ink-2">
            {profile.professional_summary}
          </p>
        )}

        {sections.length > 0 && (
          <div className="mt-10 grid grid-cols-2 border-l border-t border-rule sm:grid-cols-3">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="group border-b border-r border-rule bg-white/40 px-4 py-4 transition-colors hover:bg-white"
              >
                <span className="block font-serif text-3xl tabular-nums text-ink">{s.count}</span>
                <span className="mt-1 flex items-center justify-between text-xs text-muted group-hover:text-ink">
                  {s.label}
                  <span className="opacity-0 transition-opacity group-hover:opacity-100">↓</span>
                </span>
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ------------------------------------------------ Active filter banner */}
      {activeSkill && (
        <div className="no-print fade-in sticky top-16 z-20 -mx-4 mb-2 flex items-center justify-between gap-3 border border-ink bg-ink px-4 py-2.5 text-sm text-paper">
          <span>
            Showing evidence for <strong className="font-semibold">{activeSkill}</strong> —{' '}
            {matchCount === 0 ? 'listed as a skill, but not mentioned in any role or project' : `${matchCount} matching ${matchCount === 1 ? 'entry' : 'entries'}`}
          </span>
          <span className="flex shrink-0 gap-4">
            <button
              onClick={() => onAsk(`How much real experience does the candidate have with ${activeSkill}? Cite where it appears.`)}
              className="underline decoration-paper/40 underline-offset-4 hover:decoration-paper"
            >
              Ask
            </button>
            <button onClick={() => setActiveSkill(null)} className="opacity-70 hover:opacity-100">
              Clear ✕
            </button>
          </span>
        </div>
      )}

      {/* ------------------------------------------------ Skills */}
      {(profile.technical_skills.length > 0 || profile.soft_skills.length > 0) && (
        <Section
          id="skills"
          title="Skills"
          aside={
            profile.technical_skills.length > 8 && (
              <input
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="Find a skill…"
                className="no-print w-40 border-b border-rule bg-transparent py-1 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none"
              />
            )
          }
        >
          {profile.technical_skills.length > 0 && (
            <>
              <p className="no-print mb-3 text-xs text-muted">
                Click a skill to highlight where it’s used. The number shows how many roles or projects back it up.
              </p>
              <div className="flex flex-wrap gap-2">
                {visibleSkills.map((s) => {
                  const n = evidence.get(s) || 0
                  return (
                    <button key={s} onClick={() => toggleSkill(s)} aria-pressed={norm(activeSkill) === norm(s)} className="tag">
                      {s}
                      <span
                        className={`min-w-4 text-center text-[11px] tabular-nums ${n === 0 ? 'opacity-40' : 'opacity-70'}`}
                      >
                        {n}
                      </span>
                    </button>
                  )
                })}
                {visibleSkills.length === 0 && (
                  <p className="text-sm italic text-muted">No skill matches “{skillQuery}”.</p>
                )}
              </div>
            </>
          )}
          {profile.soft_skills.length > 0 && (
            <div className="mt-8">
              <p className="eyebrow mb-2">Soft skills</p>
              <p className="text-[15px] italic leading-relaxed text-ink-2">{profile.soft_skills.join(' · ')}</p>
            </div>
          )}
        </Section>
      )}

      {profile.work_experience.length > 0 && (
        <Section id="experience" title="Experience">
          {renderExperience(profile.work_experience, 'role')}
        </Section>
      )}

      {profile.internships.length > 0 && (
        <Section id="internships" title="Internships">
          {renderExperience(profile.internships, 'internship')}
        </Section>
      )}

      {profile.projects.length > 0 && (
        <Section id="projects" title="Projects">
          <div className="space-y-2">
            {profile.projects.map((p, i) => {
              const hit = activeSkill ? projMatches(activeSkill, p) : false
              return (
                <Entry
                  key={i}
                  title={p.name}
                  description={p.description}
                  tags={p.tech_stack}
                  href={p.link}
                  dimmed={!!activeSkill && !hit}
                  highlighted={hit}
                  activeSkill={activeSkill}
                  onTagClick={toggleSkill}
                  onAsk={() =>
                    onAsk(
                      `Explain the "${p.name}" project: what problem it solved, the candidate's role, and the technical decisions involved.`,
                    )
                  }
                />
              )
            })}
          </div>
        </Section>
      )}

      {profile.education.length > 0 && (
        <Section id="education" title="Education">
          <ul className="space-y-3">
            {profile.education.map((item, i) => (
              <li key={i} className="border-l-2 border-rule pl-4 text-[15px] leading-relaxed text-ink">
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {awards.length > 0 && (
        <Section id="recognition" title="Certifications & achievements">
          <ul className="grid gap-3 sm:grid-cols-2">
            {awards.map((item, i) => (
              <li key={i} className="border border-rule bg-white/40 px-4 py-3 text-[15px] leading-relaxed text-ink">
                {item}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  )
}
