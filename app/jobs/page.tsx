import type { Metadata } from 'next'
import JobsBoard, { type JobsBoardSearchParams } from '@/components/jobs/JobsBoard'
import { SITE_URL } from '@/lib/constants'

// "/" is the canonical URL for the jobs board (see app/page.tsx) -- this
// route stays live for existing links/bookmarks, but points search engines
// at the root so the two don't compete as duplicate content.
export const metadata: Metadata = {
  title: 'Data Center Jobs — Corestack',
  description:
    'Browse open roles in data center construction, operations, critical power, cooling, and networking. The job board for infrastructure professionals.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Data Center Jobs — Corestack',
    description:
      'Browse open roles in data center construction, operations, critical power, cooling, and networking.',
    url: `${SITE_URL}/jobs`,
    siteName: 'Corestack',
    type: 'website',
  },
}

interface PageProps {
  searchParams: Promise<JobsBoardSearchParams>
}

export default async function JobsPage({ searchParams }: PageProps) {
  const sp = await searchParams
  return <JobsBoard searchParams={sp} basePath="/jobs" />
}
