import { useState, useEffect, useMemo } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { useInterviews } from '@/hooks/useInterviews'
import { getStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide, ParticipantEvent } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import ParticipantHistoryPanel from '@/components/participants/ParticipantHistoryPanel'
import { Model } from 'survey-core'
import { Survey } from 'survey-react-ui'
import 'survey-core/defaultV2.min.css'
import { getSurveyThemeForCreator } from '@/lib/surveyTheme'
import { toast } from 'sonner'

export default function InterviewFormPage() {
  const { id, interviewId } = useParams<{ id: string; interviewId: string }>()
  const navigate = useNavigate()
  const { projects } = useProjects()
  const { participants } = useParticipants(id || '')
  const { interviews, updateInterview, addInterviewEvent } = useInterviews(id || '')
  const [surveyModel, setSurveyModel] = useState<Model | null>(null)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [interviewerNotes, setInterviewerNotes] = useState('')
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  
  const project = projects.find(p => p.id === id)
  const interview = interviews.find(i => i.id === interviewId)
  const participant = interview ? participants.find(p => p.id === interview.participantId) : null
  
  // Get interview guide
  const guide = useMemo(() => {
    if (!interview) return null
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    return guides.find(g => g.id === interview.guideId) || null
  }, [interview])
  
  // Initialize survey model
  useEffect(() => {
    if (!guide || !interview) return
    
    const surveyJson = guide.surveyJson as any
    
    // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
    surveyJson.theme = JSON.parse(JSON.stringify(getSurveyThemeForCreator()))
    
    const survey = new Model(surveyJson)
    
    // Load existing responses if any
    if (interview.responses && Object.keys(interview.responses).length > 0) {
      survey.data = interview.responses
      setFormData(interview.responses)
    }
    
    // Track changes
    survey.onValueChanged.add((sender) => {
      setFormData(sender.data)
      setHasUnsavedChanges(true)
    })
    
    setSurveyModel(survey)
    
    return () => {
      survey.onValueChanged.clear()
    }
  }, [guide, interview])
  
  // Load interviewer notes
  useEffect(() => {
    if (interview?.interviewerNotes) {
      setInterviewerNotes(interview.interviewerNotes)
    }
  }, [interview])
  
  const handleSave = () => {
    if (!interview) return
    
    const now = new Date().toISOString()
    const wasCompleted = interview.status === 'completed'
    
    // Determine new status
    let newStatus = interview.status
    if (interview.status === 'scheduled') {
      newStatus = 'in_progress'
    }
    
    // Check if all required fields are filled (basic check)
    const allFieldsFilled = Object.keys(formData).length > 0
    
    // Update interview
    updateInterview(interview.id, {
      responses: formData,
      status: newStatus as any,
      conductedDate: interview.conductedDate || now,
      interviewerNotes: interviewerNotes || undefined,
    })
    
    // Add saved event
    const savedEvent: ParticipantEvent = {
      id: crypto.randomUUID(),
      type: 'saved',
      timestamp: now,
    }
    addInterviewEvent(interview.id, savedEvent)
    
    setHasUnsavedChanges(false)
    toast.success('Interview responses saved')
  }
  
  const handleComplete = () => {
    if (!interview) return
    
    const now = new Date().toISOString()
    
    // Update interview to completed
    updateInterview(interview.id, {
      responses: formData,
      status: 'completed',
      completedDate: now,
      conductedDate: interview.conductedDate || now,
      interviewerNotes: interviewerNotes || undefined,
    })
    
    // Add completed event
    const completedEvent: ParticipantEvent = {
      id: crypto.randomUUID(),
      type: 'saved',
      timestamp: now,
    }
    addInterviewEvent(interview.id, completedEvent)
    
    // Update participant status
    if (participant) {
      // This would need to be done through useParticipants hook
      // For now, we'll just show a toast
    }
    
    setHasUnsavedChanges(false)
    toast.success('Interview completed')
    navigate(`/projects/${id}/interviews`)
  }
  
  if (!project || !interview || !participant || !guide) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Interview not found</p>
        <Link to={`/projects/${id}/interviews`}>
          <Button variant="outline">Back to Interviews</Button>
        </Link>
      </div>
    )
  }
  
  return (
    <div className="flex gap-6">
      {/* Main Interview Form */}
      <div className="flex-1 max-w-4xl">
        <div className="mb-6">
          <Link 
            to={`/projects/${id}/interviews`} 
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Interviews
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Conduct Interview</h1>
              <p className="text-sm text-gray-600 mt-1">
                {participant.codedId} • {project.name}
              </p>
            </div>
            <div className="flex gap-2">
              {hasUnsavedChanges && (
                <span className="text-sm text-orange-600 self-center">Unsaved changes</span>
              )}
              <Button onClick={handleSave} variant="outline">
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              {interview.status !== 'completed' && (
                <Button onClick={handleComplete}>
                  Complete Interview
                </Button>
              )}
            </div>
          </div>
        </div>
        
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Interview Responses</CardTitle>
          </CardHeader>
          <CardContent>
            {surveyModel ? (
              <div className="survey-container">
                <Survey model={surveyModel} />
              </div>
            ) : (
              <div className="p-4 text-center text-gray-500">
                Loading interview form...
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Interviewer Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={interviewerNotes}
              onChange={(e) => {
                setInterviewerNotes(e.target.value)
                setHasUnsavedChanges(true)
              }}
              placeholder="Add any additional notes about this interview..."
              rows={6}
              className="mb-4"
            />
            <p className="text-xs text-gray-500">
              Notes are saved automatically when you click Save or Complete Interview.
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* History Panel */}
      <div className="w-96 flex-shrink-0">
        <ParticipantHistoryPanel
          events={interview.history || []}
          comments={[]}
          onAddComment={() => {
            toast.info('Comments are added via Interviewer Notes')
          }}
        />
      </div>
    </div>
  )
}
