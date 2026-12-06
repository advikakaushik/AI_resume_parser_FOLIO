import type { CandidateProfile } from '../types'

export interface SectionDef {
  id: string
  label: string
  count?: number
}

/** Which sections exist for this profile, in display order. */
export function getSections(p: CandidateProfile): SectionDef[] {
  const s: SectionDef[] = []
  const skills = p.technical_skills.length + p.soft_skills.length
  if (skills) s.push({ id: 'skills', label: 'Skills', count: skills })
  if (p.work_experience.length) s.push({ id: 'experience', label: 'Experience', count: p.work_experience.length })
  if (p.internships.length) s.push({ id: 'internships', label: 'Internships', count: p.internships.length })
  if (p.projects.length) s.push({ id: 'projects', label: 'Projects', count: p.projects.length })
  if (p.education.length) s.push({ id: 'education', label: 'Education', count: p.education.length })
  const awards = p.certifications.length + p.achievements.length
  if (awards) s.push({ id: 'recognition', label: 'Recognition', count: awards })
  return s
}
