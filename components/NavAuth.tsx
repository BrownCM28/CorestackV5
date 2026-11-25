'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CircleUser } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { geistSans } from '@/lib/fonts'
import type { User } from '@supabase/supabase-js'
import type { UserType } from '@/lib/types'

// Geist (not the Tabular display font the rest of the body renders in) --
// nav-button text is UI copy, not a headline.
const tileClassName = `${geistSans.className} flex items-center px-2.5 sm:px-4 text-xs sm:text-sm font-medium border-l border-black transition-colors duration-150 hover:bg-[#3ecf8e] hover:text-black focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-offset-0 outline-none whitespace-nowrap`

// "Find a Job" + "Post a Job" at full length, next to even a compact logo,
// doesn't fit a phone-width screen -- below sm this shows the short form
// instead of shrinking font/padding past legibility.
function NavTile({ href, short, full }: { href: string; short: string; full: string }) {
  // aria-label pins the accessible name to the full label regardless of
  // which <span> CSS is showing -- without it, a screen reader (and a
  // testing-library query, since jsdom doesn't evaluate the sm: media
  // query) would read both spans' text concatenated together.
  return (
    <Link href={href} aria-label={full} className={tileClassName}>
      <span aria-hidden="true" className="sm:hidden">
        {short}
      </span>
      <span aria-hidden="true" className="hidden sm:inline">
        {full}
      </span>
    </Link>
  )
}

export default function NavAuth() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [userType, setUserType] = useState<UserType | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const supabase = createClient()
    let cancelled = false

    async function loadUserType(userId: string) {
      const { data } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', userId)
        .maybeSingle()
      if (!cancelled) setUserType((data?.user_type as UserType | null) ?? null)
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) loadUserType(user.id)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        loadUserType(session.user.id)
      } else {
        setUserType(null)
      }
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [])

  // Close the account dropdown on an outside click.
  useEffect(() => {
    if (!menuOpen) return
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setMenuOpen(false)
    router.push('/')
    router.refresh()
  }

  // Signed out: the only two things in the nav are the two entry points
  // into the board -- no separate Sign In link (applying to a job or
  // posting one handles auth itself where it's actually needed).
  if (!user) {
    return (
      <>
        <NavTile href="/" short="Jobs" full="Find a Job" />
        <NavTile href="/post" short="Post" full="Post a Job" />
      </>
    )
  }

  // Employers get "Post a Job". Job seekers (and signed-in users still mid-
  // onboarding, before they've picked a role) get "Find a Job".
  const ctaTile =
    userType === 'employer'
      ? { href: '/post', short: 'Post', full: 'Post a Job' }
      : { href: '/', short: 'Jobs', full: 'Find a Job' }

  return (
    <>
      <NavTile {...ctaTile} />

      <div ref={menuRef} className="relative h-full border-l border-black">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Account menu"
          className="h-full px-2.5 sm:px-4 flex items-center justify-center transition-colors duration-150 hover:bg-[#3ecf8e] hover:text-black focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-inset outline-none"
        >
          <CircleUser size={18} aria-hidden="true" />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="Account"
            className={`${geistSans.className} absolute right-0 top-full w-56 bg-white border border-black divide-y divide-black z-50`}
          >
            <p className="px-4 py-3 text-xs text-black/50 truncate">{user.email}</p>
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setMenuOpen(false)}
              className="block px-4 py-3 text-sm font-medium transition-colors duration-150 hover:bg-[#3ecf8e] hover:text-black focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-inset outline-none"
            >
              Dashboard
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="w-full text-left px-4 py-3 text-sm font-medium transition-colors duration-150 hover:bg-[#3ecf8e] hover:text-black focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-inset outline-none"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </>
  )
}
