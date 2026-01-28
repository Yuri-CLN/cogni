import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ProjectProvider } from './contexts/ProjectContext'
import Layout from './components/layout/Layout'
import ProjectListPage from './pages/projects/ProjectListPage'
import ProjectCreatePage from './pages/projects/ProjectCreatePage'
import ProjectDetailPage from './pages/projects/ProjectDetailPage'
import SetupPage from './pages/projects/SetupPage'
import ParticipantsPage from './pages/projects/ParticipantsPage'
import ParticipantFormPage from './pages/projects/ParticipantFormPage'
import InterviewGuidePage from './pages/projects/InterviewGuidePage'
import InterviewsPage from './pages/projects/InterviewsPage'
import InterviewFormPage from './pages/projects/InterviewFormPage'
import EvidencePage from './pages/projects/EvidencePage'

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
            <Route path="/projects/:id/setup" element={<SetupPage />} />
            <Route path="/projects/:id/participants" element={<ParticipantsPage />} />
            <Route path="/projects/:id/participants/new" element={<ParticipantFormPage />} />
            <Route path="/projects/:id/participants/:participantId/edit" element={<ParticipantFormPage />} />
            <Route path="/projects/:id/interview-guide" element={<InterviewGuidePage />} />
            <Route path="/projects/:id/interviews" element={<InterviewsPage />} />
            <Route path="/projects/:id/interviews/:interviewId" element={<InterviewFormPage />} />
            <Route path="/projects/:id/evidence" element={<EvidencePage />} />
          </Routes>
        </Layout>
        <Toaster position="top-right" />
      </BrowserRouter>
    </ProjectProvider>
  )
}

export default App
