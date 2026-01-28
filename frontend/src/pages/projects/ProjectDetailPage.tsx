import { useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, FileText, Users, ClipboardList, Download, MessageSquare } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { useInterviews } from '@/hooks/useInterviews'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/utils'
import { getStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide } from '@/types'

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { projects, setCurrentProject } = useProjects()
  const { participants } = useParticipants(id || '')
  const { interviews } = useInterviews(id || '')
  
  const project = projects.find(p => p.id === id)
  
  // Check if interview guide exists
  const interviewGuide = useMemo(() => {
    if (!id) return null
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    return guides.find(g => g.projectId === id && g.isActive) || null
  }, [id])
  
  // Calculate interview stats
  const completedInterviews = interviews.filter(i => i.status === 'completed').length
  const totalInterviews = interviews.length
  
  useEffect(() => {
    if (id) {
      setCurrentProject(id)
    }
    return () => setCurrentProject(null)
  }, [id, setCurrentProject])
  
  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Project not found</p>
        <Link to="/projects">
          <Button variant="outline">Back to Cognitive Debriefs</Button>
        </Link>
      </div>
    )
  }
  
  const stats = [
    {
      label: 'Scale Items',
      value: project.scale?.items.length || 0,
      icon: FileText,
      link: `/projects/${id}/setup`,
    },
    {
      label: 'Participants',
      value: participants.length,
      icon: Users,
      link: `/projects/${id}/participants`,
    },
    {
      label: 'Interviews',
      value: `${completedInterviews}/${totalInterviews}`,
      icon: MessageSquare,
      link: `/projects/${id}/interviews`,
    },
    {
      label: 'Completion',
      value: participants.length > 0 ? `${Math.round((completedInterviews / participants.length) * 100)}%` : '0%',
      icon: Download,
      link: `/projects/${id}/interviews`,
    },
  ]
  
  const quickActions = [
    { label: 'View/Edit Scale', icon: FileText, path: `/projects/${id}/setup` },
    { label: 'Add Participant', icon: Users, path: `/projects/${id}/participants` },
    { label: 'Design Interview Guide', icon: ClipboardList, path: `/projects/${id}/interview-guide` },
    { label: 'Conduct Interviews', icon: MessageSquare, path: `/projects/${id}/interviews` },
  ]
  
  return (
    <div>
      <div className="mb-6">
        <Link to="/projects" className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Cognitive Debriefs
        </Link>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{project.name}</h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
              <span>{project.targetLanguageLabel}</span>
              {project.targetDate && <span>• Due: {formatDate(project.targetDate)}</span>}
            </div>
          </div>
          <StatusBadge status={project.status} />
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          const content = (
            <Card className={stat.link ? 'hover:shadow-md transition-shadow cursor-pointer' : ''}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-md">
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                    <div className="text-sm text-gray-500">{stat.label}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
          
          return stat.link ? (
            <Link key={stat.label} to={stat.link}>
              {content}
            </Link>
          ) : (
            <div key={stat.label}>{content}</div>
          )
        })}
      </div>
      
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.label} to={action.path}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6 text-center">
                    <Icon className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                    <div className="text-sm font-medium text-gray-700">{action.label}</div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <h2 className="text-lg font-semibold mb-4">Setup Progress</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Basic information configured</span>
            </div>
            {project.scale ? (
              <div className="flex items-center gap-2">
                <span className="text-green-600">✓</span>
                <span>Scale uploaded ({project.scale.items.length} items)</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-gray-400">
                <span>○</span>
                <span>Concept document uploaded</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="text-green-600">✓</span>
              <span>Demographics configured ({project.demographicTemplate} template)</span>
            </div>
            {interviewGuide ? (
              <Link 
                to={`/projects/${id}/interview-guide`}
                className="flex items-center gap-2 text-green-600 hover:text-green-700"
              >
                <span>✓</span>
                <span>Interview guide designed</span>
              </Link>
            ) : (
              <Link 
                to={`/projects/${id}/interview-guide`}
                className="flex items-center gap-2 text-gray-400 hover:text-gray-600"
              >
                <span>○</span>
                <span>Interview guide designed</span>
              </Link>
            )}
            <Link 
              to={`/projects/${id}/participants`}
              className={`flex items-center gap-2 ${participants.length >= 5 ? 'text-green-600 hover:text-green-700' : 'text-gray-400 hover:text-gray-600'}`}
            >
              <span>{participants.length >= 5 ? '✓' : '○'}</span>
              <span>Participants registered ({participants.length}/5 minimum recommended)</span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
