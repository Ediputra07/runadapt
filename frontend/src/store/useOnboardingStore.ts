import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ExperienceLevel, RunningPath } from '@/types'

interface OnboardingState {
  currentStep: number
  track: RunningPath | ''
  level: ExperienceLevel | ''
  sessions_per_week: number | null
  recovery_cleared: boolean | null
  setStep: (step: number) => void
  setTrack: (track: RunningPath) => void
  setLevel: (level: ExperienceLevel) => void
  setSessionsPerWeek: (sessions: number) => void
  setRecoveryCleared: (cleared: boolean) => void
  reset: () => void
}

const initialState = {
  currentStep: 1,
  track: '' as const,
  level: '' as const,
  sessions_per_week: null as number | null,
  recovery_cleared: null as boolean | null,
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,
      setStep: (currentStep) => set({ currentStep }),
      setTrack: (track) =>
        set((state) => ({
          track,
          // Reset recovery_cleared jika pengguna mengganti jalur ke non-recovery
          recovery_cleared: track === 'recovery' ? state.recovery_cleared : null,
        })),
      setLevel: (level) => set({ level }),
      setSessionsPerWeek: (sessions_per_week) => set({ sessions_per_week }),
      setRecoveryCleared: (recovery_cleared) => set({ recovery_cleared }),
      reset: () => set(initialState),
    }),
    {
      name: 'runadapt-onboarding',
    }
  )
)
