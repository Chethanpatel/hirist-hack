import type { CandidateProfile, Job, Scorecard, StepScore } from '../types'

// Demo-mode fixtures. Companies and roles are fictional.
export const MOCK_PROFILE: CandidateProfile = {
  name: 'Asha',
  role: 'Data Scientist',
  experience: '5 years',
  city: 'Bengaluru',
  companyType: 'Product',
  skills: ['Python', 'Classical ML', 'Recommender Systems'],
}

export const MOCK_JOBS: Job[] = [
  { id: 'job-1', title: 'Senior Data Scientist, Recommendations', company: 'Northwind Analytics', location: 'Bengaluru · Hybrid', experience: '5-8 yrs', skills: ['Python', 'Classical ML', 'Recommender Systems', 'SQL'], matchScore: 91 },
  { id: 'job-2', title: 'Data Scientist, Personalization', company: 'Lumen Commerce', location: 'Remote · India', experience: '4-6 yrs', skills: ['Python', 'Collaborative Filtering', 'A/B Testing', 'Spark'], matchScore: 84 },
  { id: 'job-3', title: 'ML Engineer, Ranking', company: 'Brightpath Labs', location: 'Pune', experience: '3-5 yrs', skills: ['Python', 'PyTorch', 'Ranking Models', 'Feature Stores'], matchScore: 77 },
  { id: 'job-4', title: 'Applied Scientist, Search & Discovery', company: 'Orbit Retail', location: 'Hyderabad · Hybrid', experience: '5+ yrs', skills: ['Python', 'Information Retrieval', 'Embeddings'], matchScore: 72 },
  { id: 'job-5', title: 'Data Scientist, Growth ML', company: 'Helix Mobility', location: 'Bengaluru', experience: '4-7 yrs', skills: ['Python', 'Classical ML', 'Uplift Modeling'], matchScore: 65 },
]

export const MOCK_SCORES: StepScore[] = [
  { stage: 'project', question: 'Recommender project end-to-end', score: 78, feedback: 'Clear ownership, metrics named.' },
  { stage: 'q1', question: 'Explain matrix factorisation vs. two-tower models', score: 72, feedback: 'Good intuition; thin on trade-offs.' },
  { stage: 'q2', question: 'How would you evaluate a ranking model offline?', score: 85, feedback: 'Strong: NDCG, leakage, online check.' },
  { stage: 'q3', question: 'Cold-start for a new catalogue item', score: 64, feedback: 'Mentioned content features only.' },
]

export const MOCK_SCORECARD: Scorecard = {
  score: 79,
  verdict: 'Strong match for the recommendations role. Recommend a live follow-up round.',
  strengths: ['Hands-on recommender systems', 'Clear evaluation thinking', 'Solid Python fundamentals'],
  gaps: ['Cold-start strategies need depth', 'Limited large-scale Spark work'],
}
