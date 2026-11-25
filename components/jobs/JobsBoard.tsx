import { Suspense } from 'react'
import Link from 'next/link'
import { getJobs, getJobCompanies } from '@/lib/api'
import JobGrid from '@/components/jobs/JobGrid'
import JobFilters from '@/components/jobs/JobFilters'
import JobsSidebar from '@/components/jobs/JobsSidebar'
import FeaturedCollectionsBar from '@/components/jobs/FeaturedCollectionsBar'
import { geistSans } from '@/lib/fonts'
import type { DatePosted } from '@/lib/constants'
import type { JobFilters as Filters, Category } from '@/lib/types'

export interface JobsBoardSearchParams {
  category?: string
  location?: string
  remote?: string
  search?: string
  companies?: string
  posted?: string
  skills?: string
  minSalary?: string
}

interface Props {
  searchParams: JobsBoardSearchParams
  /** '/jobs' or '/' -- where filter-updating links (search, category,
   * sidebar) point. Both routes render this same board; only the target
   * path for in-page filtering differs. */
  basePath: '/jobs' | '/'
}

/**
 * The jobs board itself -- search, category filters, featured collections,
 * the job grid, and the filter sidebar. Shared by app/page.tsx (now the
 * site's root) and app/jobs/page.tsx so the two canonicalized routes never
 * drift out of sync with each other.
 */
export default async function JobsBoard({ searchParams: sp, basePath }: Props) {
  const filters: Filters = { featuredFirst: true }
  if (sp.category) filters.category = sp.category as Category
  if (sp.location) filters.location = sp.location
  if (sp.remote === 'true') filters.remote = true
  if (sp.search) filters.search = sp.search
  if (sp.companies) filters.companies = sp.companies.split(',').filter(Boolean)
  if (sp.posted) filters.postedWithin = sp.posted as DatePosted
  if (sp.skills) filters.skills = sp.skills.split(',').filter(Boolean)
  if (sp.minSalary) filters.minSalary = Number(sp.minSalary)

  const [jobs, companies] = await Promise.all([
    getJobs(filters).catch(() => []),
    getJobCompanies().catch(() => []),
  ])

  return (
    <div
      className="px-6 py-10"
      style={{
        backgroundImage:
          'radial-gradient(circle, rgba(0,0,0,0.07) 1.2px, transparent 1.2px)',
        backgroundSize: '22px 22px',
        backgroundColor: '#ffffff',
        minHeight: '100vh',
      }}
    >
      <div className="max-w-7xl mx-auto">
        <h1
          className={`${geistSans.className} text-center text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight leading-tight mb-10`}
        >
          Building the World&rsquo;s Critical Infrastructure.
        </h1>

        <FeaturedCollectionsBar />

        <Suspense fallback={null}>
          <JobFilters basePath={basePath} />
        </Suspense>

        <div className="mt-3 mb-2">
          <Link
            href="/dashboard/alerts"
            className="text-xs text-black/40 hover:text-black transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#3ecf8e] outline-none"
          >
            Get alerts for this search →
          </Link>
        </div>

        <div className="mt-8 flex gap-6 items-start">
          <div className="flex-1 min-w-0">
            <JobGrid jobs={jobs} titleWeight="medium" />
          </div>

          <Suspense fallback={null}>
            <JobsSidebar companies={companies} basePath={basePath} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
