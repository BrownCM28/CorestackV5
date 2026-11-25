import Link from 'next/link'
import Image from 'next/image'
import NavAuth from '@/components/NavAuth'

// A logo truly centered over full-width "Find a Job" / "Post a Job" text
// CTAs only has room to breathe from the sm breakpoint up -- at phone
// widths the two necessarily collide, so below sm this reverts to a
// standard left-logo/right-CTA row instead of fighting for the same pixels.
export default function MosaicNav() {
  return (
    <nav aria-label="Main navigation" className="relative border-b border-black">
      <div className="flex items-stretch justify-between sm:justify-end h-12">
        <Link
          href="/"
          className="sm:hidden flex items-center px-3 focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-inset outline-none"
          aria-label="Corestack home"
        >
          <Image
            src="/corestack-logo.webp"
            alt="Corestack"
            width={120}
            height={28}
            className="h-8 w-auto object-contain"
            priority
          />
        </Link>

        {/* Wrapped so justify-between treats the CTAs as one group on the
           right, instead of spacing each of NavAuth's top-level links
           evenly against the logo. */}
        <div className="flex items-stretch">
          <NavAuth />
        </div>
      </div>

      <Link
        href="/"
        className="hidden sm:flex absolute left-1/2 top-0 -translate-x-1/2 h-12 items-center justify-center px-8 focus-visible:ring-2 focus-visible:ring-[#3ecf8e] focus-visible:ring-inset outline-none"
        aria-label="Corestack home"
      >
        <Image
          src="/corestack-logo.webp"
          alt="Corestack"
          width={120}
          height={28}
          className="h-10 w-auto object-contain"
          priority
        />
      </Link>
    </nav>
  )
}
