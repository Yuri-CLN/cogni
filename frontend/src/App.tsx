import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ProjectProvider } from './contexts/ProjectContext'
import Layout from './components/layout/Layout'
import ProjectListPage from './pages/projects/ProjectListPage'
import ProjectCreatePage from './pages/projects/ProjectCreatePage'
import ProjectDetailPage from './pages/projects/ProjectDetailPage'
import ProjectSetupPage from './pages/projects/ProjectSetupPage'
import ParticipantsPage from './pages/projects/ParticipantsPage'

function App() {
  return (
    <ProjectProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/projects" replace />} />
            <Route path="/projects" element={<ProjectListPage />} />
            <Route path="/projects/new" element={<ProjectCreatePage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/projects/:id/setup" element={<ProjectSetupPage />} />
            <Route path="/projects/:id/participants" element={<ParticipantsPage />} />
          </Routes>
        </Layout>
        <Toaster position="top-right" />
      </BrowserRouter>
    </ProjectProvider>
  )
}

export default App
