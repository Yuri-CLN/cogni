import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Edit, Trash2, Sparkles } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import DemographicsSurvey from '@/components/survey/DemographicsSurvey'
import { toast } from 'sonner'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide, Participant } from '@/types'
import defaultSurvey from '@/data/default-survey.json'

export default function ParticipantsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { projects } = useProjects()
  const { participants, addParticipant, updateParticipant, deleteParticipant } = useParticipants(id || '')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [isSynthetic, setIsSynthetic] = useState(false)
  
  const project = projects.find(p => p.id === id)
  
  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Project not found</p>
        <Link to="/projects">
          <Button variant="outline">Back to Projects</Button>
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
  
  const handleSurveyComplete = (data: Record<string, any>) => {
    if (editingId) {
      updateParticipant(editingId, { demographics: data })
      toast.success('Participant updated')
      setEditingId(null)
      setFormData({})
      setIsSynthetic(false)
    } else {
      addParticipant(data)
      toast.success(`Participant ${isSynthetic ? '(Synthetic) ' : ''}added`)
      setShowAddForm(false)
      setFormData({})
      setIsSynthetic(false)
    }
  }
  
  const handleSurveyUpdate = (data: Record<string, any>) => {
    setFormData(data)
  }
  
  const handleEdit = (participantId: string) => {
    const participant = participants.find(p => p.id === participantId)
    if (participant) {
      setEditingId(participantId)
      setFormData(participant.demographics)
      setIsSynthetic(false) // Reset synthetic flag when editing
      setShowAddForm(true)
    }
  }
  
  const handleDelete = (participantId: string) => {
    if (confirm('Are you sure you want to delete this participant?')) {
      deleteParticipant(participantId)
      toast.success('Participant deleted')
    }
  }
  
  const handleCancel = () => {
    setShowAddForm(false)
    setEditingId(null)
    setFormData({})
    setIsSynthetic(false)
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
    
    setFormData(randomData)
    toast.success('Random data generated')
  }
  
  const surveyJson = buildSurveyJson()
  
  return (
    <div>
      <div className="mb-6">
        <Link to={`/projects/${id}`} className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Project
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Participants</h1>
            <p className="text-sm text-gray-600 mt-1">{project.name}</p>
          </div>
          {!showAddForm && (
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Participant
            </Button>
          )}
        </div>
      </div>
      
      {showAddForm && (
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {editingId ? 'Edit Participant' : 'Add New Participant'}
              </CardTitle>
              {!editingId && (
                <div className="flex items-center gap-4">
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
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <DemographicsSurvey
              key={JSON.stringify(formData)} // Force re-render when formData changes
              surveyJson={surveyJson}
              initialData={formData}
              onComplete={handleSurveyComplete}
              onUpdate={handleSurveyUpdate}
            />
            <div className="mt-4 flex items-center gap-2">
              <Button onClick={handleCancel} variant="outline">
                Cancel
              </Button>
              <p className="text-xs text-gray-500">
                Complete the form above and click Submit to save the participant.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
      
      <div className="space-y-4">
        {participants.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500 mb-4">No participants yet</p>
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Participant
              </Button>
            </CardContent>
          </Card>
        ) : (
          participants.map((participant) => (
            <Card key={participant.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="text-lg font-semibold">{participant.codedId}</h3>
                      <StatusBadge status={participant.status} />
                      <span className="text-sm text-gray-500">
                        Created: {new Date(participant.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {Object.entries(participant.demographics).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium text-gray-700 capitalize">
                            {key.replace(/_/g, ' ')}:
                          </span>{' '}
                          <span className="text-gray-600">
                            {Array.isArray(value) ? value.join(', ') : String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 ml-4">
                    <select
                      value={participant.status}
                      onChange={(e) => {
                        updateParticipant(participant.id, { 
                          status: e.target.value as Participant['status'] 
                        })
                        toast.success('Status updated')
                      }}
                      className="text-sm px-2 py-1 border border-gray-300 rounded-md"
                    >
                      <option value="draft">Draft</option>
                      <option value="approved">Approved</option>
                      <option value="archived">Archived</option>
                      <option value="enrolled">Enrolled</option>
                      <option value="interviewed">Interviewed</option>
                      <option value="study completed">Study Completed</option>
                    </select>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(participant.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(participant.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
