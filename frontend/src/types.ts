export interface Experience {
  company: string | null
  role: string | null
  duration: string | null
  description: string | null
  skills_used: string[]
}

export interface Project {
  name: string | null
  description: string | null
  tech_stack: string[]
  link: string | null
}

export interface CandidateProfile {
  name: string | null
  email: string | null
  phone: string | null
  professional_summary: string | null
  education: string[]
  technical_skills: string[]
  soft_skills: string[]
  projects: Project[]
  work_experience: Experience[]
  internships: Experience[]
  certifications: string[]
  achievements: string[]
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
