import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useUIStore } from '@/store/uiStore'
import { RequireAuth } from '@/layouts/RequireAuth'
import { AppShell } from '@/layouts/AppShell'
import { Toaster } from '@/components/ui/Toaster'
import Login from '@/pages/Login'
import Overview from '@/pages/Overview'
import MyWork from '@/pages/MyWork'
import ProjectPage from '@/pages/ProjectPage'
import NotFound from '@/pages/NotFound'

export default function App() {
  const theme = useUIStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'bone' ? '#f1ece1' : '#14130f')
  }, [theme])

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RequireAuth><AppShell /></RequireAuth>}>
          <Route index element={<Overview />} />
          <Route path="my-work" element={<MyWork />} />
          <Route path="p/:projectKey" element={<ProjectPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toaster />
    </>
  )
}
