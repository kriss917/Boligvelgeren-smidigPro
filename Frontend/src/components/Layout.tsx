import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Header } from './Header'

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-svh">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 pt-5 pb-32">
        <Outlet />
      </main>
    </div>
  )
}
