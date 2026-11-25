import localFont from 'next/font/local'
import { Geist, Geist_Mono } from 'next/font/google'

// Homepage-only display font. Variable weight range is 300-700 (no
// 800/900 static weight ships with this family) -- font-black headings
// render at the font's max available weight (700) instead, which is
// still the boldest cut of this typeface.
export const tabular = localFont({
  src: '../components/new_font/Tabular_Complete/Fonts/WEB/fonts/Tabular-Variable.woff2',
  variable: '--font-tabular',
  weight: '300 700',
  style: 'normal',
  display: 'swap',
})

// The design system's body/subheading font -- applied to <html> as a CSS
// variable in app/layout.tsx, and used directly (via .className) wherever
// a piece of text should read as a subheading rather than in the bold
// uppercase `tabular` display treatment.
export const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
