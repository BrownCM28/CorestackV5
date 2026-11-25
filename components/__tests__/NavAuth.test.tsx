import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NavAuth from '../NavAuth'

const mocks = vi.hoisted(() => ({
  push: vi.fn(),
  refresh: vi.fn(),
  getUser: vi.fn(),
  onAuthStateChange: vi.fn(),
  signOut: vi.fn(),
  single: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }),
}))

vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    auth: {
      getUser: mocks.getUser,
      onAuthStateChange: mocks.onAuthStateChange,
      signOut: mocks.signOut,
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: mocks.single,
        }),
      }),
    }),
  }),
}))

describe('NavAuth', () => {
  beforeEach(() => {
    mocks.push.mockReset()
    mocks.refresh.mockReset()
    mocks.getUser.mockReset().mockResolvedValue({ data: { user: null } })
    mocks.onAuthStateChange
      .mockReset()
      .mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } })
    mocks.signOut.mockReset().mockResolvedValue({ error: null })
    mocks.single.mockReset().mockResolvedValue({ data: { user_type: null } })
  })

  it('shows Find a Job and Post a Job when signed out, with no Sign In link', async () => {
    render(<NavAuth />)
    const findJob = await screen.findByRole('link', { name: 'Find a Job' })
    expect(findJob).toHaveAttribute('href', '/')
    const postJob = screen.getByRole('link', { name: 'Post a Job' })
    expect(postJob).toHaveAttribute('href', '/post')
    expect(screen.queryByRole('link', { name: 'Sign In' })).not.toBeInTheDocument()
  })

  it('shows Find a Job for a signed-in job seeker', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1', email: 'a@b.com' } } })
    mocks.single.mockResolvedValue({ data: { user_type: 'job_seeker' } })
    render(<NavAuth />)

    const cta = await screen.findByRole('link', { name: 'Find a Job' })
    expect(cta).toHaveAttribute('href', '/')
  })

  it('shows Post a Job for a signed-in employer', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1', email: 'a@b.com' } } })
    mocks.single.mockResolvedValue({ data: { user_type: 'employer' } })
    render(<NavAuth />)

    const cta = await screen.findByRole('link', { name: 'Post a Job' })
    expect(cta).toHaveAttribute('href', '/post')
  })

  it('defaults to Find a Job for a signed-in user with no role yet (mid-onboarding)', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1', email: 'a@b.com' } } })
    mocks.single.mockResolvedValue({ data: { user_type: null } })
    render(<NavAuth />)

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Find a Job' })).toBeInTheDocument()
    )
  })

  it('reveals the signed-in email, Dashboard link, and Sign Out button in the account menu', async () => {
    const user = userEvent.setup()
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1', email: 'a@b.com' } } })
    render(<NavAuth />)

    const accountButton = await screen.findByRole('button', { name: 'Account menu' })
    expect(screen.queryByText('a@b.com')).not.toBeInTheDocument()

    await user.click(accountButton)

    expect(screen.getByText('a@b.com')).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/dashboard'
    )
    expect(screen.getByRole('menuitem', { name: 'Sign Out' })).toBeInTheDocument()
  })

  it('signs out and redirects to / when Sign Out is clicked', async () => {
    const user = userEvent.setup()
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1', email: 'a@b.com' } } })
    render(<NavAuth />)

    const accountButton = await screen.findByRole('button', { name: 'Account menu' })
    await user.click(accountButton)
    await user.click(screen.getByRole('menuitem', { name: 'Sign Out' }))

    expect(mocks.signOut).toHaveBeenCalled()
    expect(mocks.push).toHaveBeenCalledWith('/')
    expect(mocks.refresh).toHaveBeenCalled()
  })
})
