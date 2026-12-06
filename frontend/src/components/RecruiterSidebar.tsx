import { useEffect, useRef, useState } from 'react'
import type { CandidateProfile } from '../types'
import { getSections } from '../lib/sections'

type Verdict = 'shortlist' | 'maybe' | 'pass' | null

const VERDICTS: { id: Exclude<Verdict, null>; label: string; color: string }[] = [
  { id: 'shortlist', label: 'Shortlist', color: 'var(--color-good)' },
  { id: 'maybe', label: 'Maybe', color: 'var(--color-warn)' },
  { id: 'pass', label: 'Pass', color: 'var(--color-accent)' },
]

function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function writeStore(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable — notes just won't persist */
  }
}

function CopyRow({ label, value, href }: { label: string; value: string; href?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1400)
    } catch {
      /* ignore */
    }
  }
  return (
    <div className="group flex items-center justify-between gap-2 py-2">
      <div className="min-w-0">
        <p className="text-[11px] text-muted">{label}</p>
        {href ? (
          <a href={href} className="link block truncate text-sm">
            {value}
          </a>
        ) : (
          <p className="truncate text-sm tabular-nums text-ink">{value}</p>
        )}
      </div>
      <button
        onClick={copy}
        className="shrink-0 border border-rule px-2 py-0.5 text-[11px] text-muted transition-colors hover:border-ink hover:text-ink"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

/** Tracks which section is currently in view. */
function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    if (!els.length) return
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [ids.join(',')]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

export default function RecruiterSidebar({ profile, onAsk }: { profile: CandidateProfile; onAsk: () => void }) {
  const storeKey = `folio:review:${profile.name || 'candidate'}:${profile.email || ''}`
  const [verdict, setVerdict] = useState<Verdict>(() => readStore(storeKey, { verdict: null, notes: '' }).verdict)
  const [notes, setNotes] = useState<string>(() => readStore(storeKey, { verdict: null, notes: '' }).notes)
  const [saved, setSaved] = useState(false)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    writeStore(storeKey, { verdict, notes })
    setSaved(true)
    const t = setTimeout(() => setSaved(false), 1200)
    return () => clearTimeout(t)
  }, [verdict, notes, storeKey])

  const sections = [{ id: 'overview', label: 'Overview' }, ...getSections(profile)]
  const active = useScrollSpy(sections.map((s) => s.id))

  return (
    <div className="space-y-8">
      {/* Contact */}
      {(profile.email || profile.phone) && (
        <div>
          <p className="eyebrow mb-1">Contact</p>
          <div className="divide-y divide-rule border-y border-rule">
            {profile.email && <CopyRow label="Email" value={profile.email} href={`mailto:${profile.email}`} />}
            {profile.phone && <CopyRow label="Phone" value={profile.phone} href={`tel:${profile.phone}`} />}
          </div>
        </div>
      )}

      {/* Section nav */}
      <nav className="no-print hidden lg:block">
        <p className="eyebrow mb-2">On this page</p>
        <ul className="border-l border-rule">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={`-ml-px flex items-center justify-between border-l py-1.5 pl-3 text-sm transition-colors ${
                  active === s.id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                {s.label}
                {'count' in s && s.count ? <span className="text-xs tabular-nums opacity-60">{s.count}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Assessment */}
      <div className="no-print">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="eyebrow">Your assessment</p>
          <span className={`text-[11px] text-muted transition-opacity ${saved ? 'opacity-100' : 'opacity-0'}`}>Saved</span>
        </div>
        <div className="grid grid-cols-3 border border-rule">
          {VERDICTS.map((v, i) => {
            const on = verdict === v.id
            return (
              <button
                key={v.id}
                onClick={() => setVerdict(on ? null : v.id)}
                aria-pressed={on}
                className={`py-2 text-sm transition-colors ${i > 0 ? 'border-l border-rule' : ''} ${
                  on ? 'text-paper' : 'text-ink-2 hover:bg-white'
                }`}
                style={on ? { backgroundColor: v.color } : undefined}
              >
                {v.label}
              </button>
            )
          })}
        </div>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          placeholder="Private notes — strengths, concerns, follow-up questions for the interview…"
          className="mt-3 w-full resize-y border border-rule bg-white/60 p-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-muted">Stored only in this browser.</p>
      </div>

      <button
        onClick={onAsk}
        className="no-print w-full bg-ink py-3 text-sm font-medium text-paper transition-colors hover:bg-ink-2"
      >
        Ask about this candidate
      </button>
    </div>
  )
}
