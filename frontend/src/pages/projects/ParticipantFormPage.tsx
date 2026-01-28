import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Sparkles, Lock, Unlock } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import DemographicsSurvey from '@/components/survey/DemographicsSurvey'
import ParticipantHistoryPanel from '@/components/participants/ParticipantHistoryPanel'
import { toast } from 'sonner'
import { ParticipantEvent, ParticipantComment } from '@/types'
import defaultSurvey from '@/data/default-survey.json'

export default function ParticipantFormPage() {
  const { id, participantId } = useParams<{ id: string; participantId?: string }>()
  const navigate = useNavigate()
  const { projects } = useProjects()
  const { 
    participants, 
    addParticipant, 
    updateParticipant,
    addParticipantEvent,
    addParticipantComment,
  } = useParticipants(id || '')
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [isSynthetic, setIsSynthetic] = useState(false)
  const previousFormDataRef = useRef<Record<string, any>>({})
  const hasTrackedInitialEntry = useRef(false)
  
  const project = projects.find(p => p.id === id)
  const isEditing = !!participantId
  const participant = isEditing ? participants.find(p => p.id === participantId) : null
  
  useEffect(() => {
    if (isEditing && participant) {
      setFormData(participant.demographics)
      previousFormDataRef.current = { ...participant.demographics }
      setIsSynthetic(false)
      hasTrackedInitialEntry.current = false // Reset so we can track first entry in edit mode
    } else {
      setFormData({})
      previousFormDataRef.current = {}
      setIsSynthetic(false)
      hasTrackedInitialEntry.current = false
    }
  }, [isEditing, participant?.id]) // Only depend on participant ID, not the whole object
  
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
  
  // Build survey JSON from project demographics
  const buildSurveyJson = () => {
    // Use the demographics survey from the project's customDemographicFields
    // This should match what was configured in the DemographicsBuilder
    // For now, we'll use the default survey which contains the demographics form
    // In the future, this could be built from project.customDemographicFields
    return null // null means use default survey
  }
  
  const handleFieldChange = (_field: string, _oldValue: any, _newValue: any) => {
    // Don't track individual field changes - only saves will be recorded
    // This prevents audit log clutter from every keystroke
  }
  
  const handleSurveyComplete = (data: Record<string, any>) => {
    const now = new Date().toISOString()
    
    if (isEditing && participantId) {
      // Track what changed for the saved event
      const oldData = participant?.demographics || {}
      const changes: Record<string, { oldValue: any; newValue: any }> = {}
      
      // Find changed fields
      Object.keys({ ...oldData, ...data }).forEach(key => {
        if (JSON.stringify(oldData[key]) !== JSON.stringify(data[key])) {
          changes[key] = {
            oldValue: oldData[key],
            newValue: data[key]
          }
        }
      })
      
      // Add saved event with change details
      const savedEvent: ParticipantEvent = {
        id: crypto.randomUUID(),
        type: 'saved',
        timestamp: now,
        // Store changes in a way that can be displayed
        field: Object.keys(changes).join(', '),
        oldValue: Object.keys(changes).length > 0 ? 'Previous values' : undefined,
        newValue: Object.keys(changes).length > 0 ? 'Updated values' : undefined,
      }
      addParticipantEvent(participantId, savedEvent)
      
      updateParticipant(participantId, { demographics: data })
      toast.success('Participant updated')
      navigate(`/projects/${id}/participants`)
    } else {
      const newParticipant = addParticipant(data, isSynthetic)
      
      // Add saved event for new participant creation
      const savedEvent: ParticipantEvent = {
        id: crypto.randomUUID(),
        type: 'saved',
        timestamp: now,
      }
      addParticipantEvent(newParticipant.id, savedEvent)
      
      toast.success(`Participant ${isSynthetic ? '(Synthetic) ' : ''}added`)
      navigate(`/projects/${id}/participants`)
    }
  }
  
  const handleSurveyUpdate = (_data: Record<string, any>) => {
    // Don't update formData on every change to prevent re-renders
    // The survey manages its own state internally
    // We only need the data on completion
  }
  
  const handleAddComment = (text: string) => {
    if (!isEditing || !participantId) {
      toast.error('Comments can only be added when editing an existing participant')
      return
    }
    
    const comment: ParticipantComment = {
      id: crypto.randomUUID(),
      text,
      timestamp: new Date().toISOString(),
    }
    
    addParticipantComment(participantId, comment)
    toast.success('Comment added')
  }
  
  const handleLockToggle = () => {
    if (!isEditing || !participantId) return
    
    const isCurrentlyLocked = participant?.isLocked || false
    const lockEvent: ParticipantEvent = {
      id: crypto.randomUUID(),
      type: isCurrentlyLocked ? 'unlocked' : 'locked',
      timestamp: new Date().toISOString(),
    }
    
    addParticipantEvent(participantId, lockEvent)
    updateParticipant(participantId, {
      isLocked: !isCurrentlyLocked,
      lockedAt: !isCurrentlyLocked ? new Date().toISOString() : undefined,
    })
    
    toast.success(`Participant ${isCurrentlyLocked ? 'unlocked' : 'locked'}`)
  }
  
  const generateRandomData = () => {
    const randomData: Record<string, any> = {}
    
    // Get survey structure to generate appropriate random data
    const surveyJson = buildSurveyJson() || defaultSurvey
    const elements = surveyJson.pages?.[0]?.elements || []
    
    elements.forEach((element: any) => {
      if (element.type === 'text' && element.inputType === 'number') {
        // Number fields (like age)
        if (element.name.toLowerCase().includes('age')) {
          randomData[element.name] = Math.floor(Math.random() * 60) + 18 // 18-77
        } else if (element.min !== undefined && element.max !== undefined) {
          randomData[element.name] = Math.floor(Math.random() * (element.max - element.min + 1)) + element.min
        } else {
          randomData[element.name] = Math.floor(Math.random() * 100)
        }
      } else if (element.type === 'radiogroup' && element.choices) {
        // Select random choice from options
        const choices = element.choices.map((c: any) => typeof c === 'string' ? c : c.value || c.text)
        randomData[element.name] = choices[Math.floor(Math.random() * choices.length)]
      } else if (element.type === 'checkbox' && element.choices) {
        // Select 1-3 random choices for multiselect
        const choices = element.choices.map((c: any) => typeof c === 'string' ? c : c.value || c.text)
        const numSelections = Math.floor(Math.random() * 3) + 1
        const shuffled = [...choices].sort(() => 0.5 - Math.random())
        randomData[element.name] = shuffled.slice(0, numSelections)
      } else if (element.type === 'date') {
        // Random date within last 50 years
        const now = new Date()
        const yearsAgo = Math.floor(Math.random() * 50)
        const randomDate = new Date(now.getFullYear() - yearsAgo, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1)
        randomData[element.name] = randomDate.toISOString().split('T')[0]
      } else if (element.type === 'text') {
        // Text fields - check field name for context
        const fieldName = element.name.toLowerCase()
        if (fieldName.includes('profession') || fieldName.includes('occupation')) {
          const professions = ['Doctor', 'Engineer', 'Teacher', 'Nurse', 'Lawyer', 'Designer', 'Developer', 'Manager', 'Researcher', 'Consultant']
          randomData[element.name] = professions[Math.floor(Math.random() * professions.length)]
        } else if (fieldName.includes('name')) {
          const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa', 'James', 'Anna']
          const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore']
          randomData[element.name] = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`
        } else {
          randomData[element.name] = `Random ${element.title || element.name} ${Math.floor(Math.random() * 1000)}`
        }
      }
    })
    
    // Update formData to trigger survey update
    setFormData(randomData)
    toast.success('Random data generated')
  }
  
  const surveyJson = buildSurveyJson()
  
  return (
    <div className="flex gap-6">
      {/* Main Form */}
      <div className="flex-1 max-w-4xl">
        <div className="mb-6">
          <Link 
            to={`/projects/${id}/participants`} 
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Participants
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditing ? 'Edit Participant' : 'Add New Participant'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">{project.name}</p>
            </div>
            <div className="flex items-center gap-4">
              {isEditing && participant && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLockToggle}
                >
                  {participant.isLocked ? (
                    <>
                      <Unlock className="h-4 w-4 mr-2" />
                      Unlock
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4 mr-2" />
                      Lock
                    </>
                  )}
                </Button>
              )}
              {!isEditing && (
                <>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isSynthetic}
                      onChange={(e) => setIsSynthetic(e.target.checked)}
                      className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                    />
                    <span className="text-sm font-medium text-gray-700">Synthetic</span>
                  </label>
                  {isSynthetic && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={generateRandomData}
                    >
                      <Sparkles className="h-4 w-4 mr-2" />
                      Fill Random Details
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle>Demographics Information</CardTitle>
          </CardHeader>
          <CardContent>
            <DemographicsSurvey
              surveyJson={surveyJson}
              initialData={formData}
              onComplete={handleSurveyComplete}
              onUpdate={handleSurveyUpdate}
              onFieldChange={handleFieldChange}
            />
            <div className="mt-4 flex items-center gap-2">
              <Button 
                onClick={() => navigate(`/projects/${id}/participants`)} 
                variant="outline"
              >
                Cancel
              </Button>
              <p className="text-xs text-gray-500">
                Complete the form above and click Submit to save the participant.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* History Panel - Only show when editing */}
      {isEditing && participant && (
        <div className="w-96 flex-shrink-0">
          <ParticipantHistoryPanel
            events={participant.history || []}
            comments={participant.comments || []}
            onAddComment={handleAddComment}
          />
        </div>
      )}
    </div>
  )
}
