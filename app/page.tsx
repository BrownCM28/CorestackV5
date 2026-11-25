import type { Metadata } from 'next'
import JobsBoard, { type JobsBoardSearchParams } from '@/components/jobs/JobsBoard'
import { SITE_URL } from '@/lib/constants'

// The jobs board itself -- "/" renders it directly rather than redirecting
// to /jobs, so there's no redirect chain for crawlers or shared links to
// follow. /jobs stays live as the same board (see app/jobs/page.tsx) and
// points its canonical tag back here, so the two never compete as
// duplicate content.
export const metadata: Metadata = {
  title: 'Corestack — Data Center Jobs',
  description:
    'The job board for the people building the cloud. Operations, construction, power, cooling, and networking roles across the data center industry.',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Corestack — Data Center Jobs',
    description:
      'The job board for the people building the cloud. Operations, construction, power, cooling, and networking roles across the data center industry.',
    url: SITE_URL,
    siteName: 'Corestack',
    type: 'website',
  },
}

interface PageProps {
  searchParams: Promise<JobsBoardSearchParams>
}

export default async function HomePage({ searchParams }: PageProps) {
  const sp = await searchParams
  return <JobsBoard searchParams={sp} basePath="/" />
}
