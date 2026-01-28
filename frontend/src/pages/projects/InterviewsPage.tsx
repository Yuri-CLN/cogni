import { useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Edit, Calendar } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { useInterviews } from '@/hooks/useInterviews'
import { getStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/utils'

const INTERVIEW_STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-yellow-100 text-yellow-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function InterviewsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { projects } = useProjects()
  const { participants } = useParticipants(id || '')
  const { interviews, createInterview, getInterviewByParticipant } = useInterviews(id || '')
  
  const project = projects.find(p => p.id === id)
  
  // Get active interview guide
  const activeGuide = useMemo(() => {
    if (!id) return null
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    return guides.find(g => g.projectId === id && g.isActive) || null
  }, [id])
  
  // Check if we can conduct interviews (need participants and guide)
  const canConductInterviews = participants.length > 0 && activeGuide !== null
  
  // Get interview data for each participant
  const participantInterviews = useMemo(() => {
    return participants.map(participant => {
      const interview = getInterviewByParticipant(participant.id)
      return {
        participant,
        interview,
      }
    })
  }, [participants, interviews, getInterviewByParticipant])
  
  const handleStartInterview = (participantId: string) => {
    if (!activeGuide) return
    const newInterview = createInterview(participantId, activeGuide.id)
    navigate(`/projects/${id}/interviews/${newInterview.id}`)
  }
  
  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Project not found</p>
      </div>
    )
  }
  
  if (!canConductInterviews) {
    return (
      <div>
        <div className="mb-6">
          <Link 
            to={`/projects/${id}`} 
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Project
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
          <p className="text-sm text-gray-600 mt-1">{project.name}</p>
        </div>
        
        <Card>
          <CardContent className="p-6">
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">
                {!activeGuide && 'Interview guide must be designed before conducting interviews.'}
                {activeGuide && participants.length === 0 && 'Participants must be registered before conducting interviews.'}
              </p>
              {!activeGuide && (
                <Link to={`/projects/${id}/interview-guide`}>
                  <Button>Design Interview Guide</Button>
                </Link>
              )}
              {activeGuide && participants.length === 0 && (
                <Link to={`/projects/${id}/participants`}>
                  <Button>Add Participants</Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }
  
  return (
    <div>
      <div className="mb-6">
        <Link 
          to={`/projects/${id}`} 
          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Project
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Interviews</h1>
        <p className="text-sm text-gray-600 mt-1">{project.name}</p>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Participant</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Scheduled Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Conducted Date</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {participantInterviews.map(({ participant, interview }) => (
                  <tr key={participant.id} className="hover:bg-gray-50">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{participant.codedId}</span>
                        {participant.isSynthetic && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                            Synthetic
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      {interview ? (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${INTERVIEW_STATUS_COLORS[interview.status] || 'bg-gray-100 text-gray-700'}`}>
                          {interview.status.replace('_', ' ')}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">Not started</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {interview?.scheduledDate ? formatDate(interview.scheduledDate) : '-'}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {interview?.conductedDate ? formatDate(interview.conductedDate) : '-'}
                    </td>
                    <td className="py-4 px-4">
                      {interview ? (
                        <Link to={`/projects/${id}/interviews/${interview.id}`}>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4 mr-1" />
                            {interview.status === 'completed' ? 'View' : 'Continue'}
                          </Button>
                        </Link>
                      ) : (
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleStartInterview(participant.id)}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Start Interview
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {participantInterviews.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No participants available for interviews
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
