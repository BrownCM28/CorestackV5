import '@testing-library/jest-dom'
import { vi } from 'vitest'

// next/font/* calls are transformed specially by Next's build; outside that
// pipeline (i.e. in Vitest) calling them directly throws. Any component that
// imports lib/fonts.ts -- even just for one font export -- pulls in the
// whole module, so this needs to be a global mock rather than a per-test one.
const mockFont = () => ({ className: 'mock-font', variable: '--mock-font' })
vi.mock('next/font/google', () => ({ Geist: mockFont, Geist_Mono: mockFont }))
vi.mock('next/font/local', () => ({ default: mockFont }))
