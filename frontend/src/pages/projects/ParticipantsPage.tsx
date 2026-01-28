import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Plus, Edit, Trash2, Settings } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { useParticipants } from '@/hooks/useParticipants'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { toast } from 'sonner'
import { Participant } from '@/types'
import DemographicsBuilder from '@/components/survey/DemographicsBuilder'
import { DemographicField } from '@/types'

type Tab = 'list' | 'demographics'

export default function ParticipantsPage() {
  const { id } = useParams<{ id: string }>()
  const { projects, updateProject } = useProjects()
  const { participants, deleteParticipant, updateParticipant } = useParticipants(id || '')
  const [activeTab, setActiveTab] = useState<Tab>('list')
  
  const project = projects.find(p => p.id === id)
  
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
  
  const handleDelete = (participantId: string) => {
    if (confirm('Are you sure you want to delete this participant?')) {
      deleteParticipant(participantId)
      toast.success('Participant deleted')
    }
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Participants</h1>
            <p className="text-sm text-gray-600 mt-1">{project.name}</p>
          </div>
          {activeTab === 'list' && (
            <Link to={`/projects/${id}/participants/new`}>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Participant
              </Button>
            </Link>
          )}
        </div>
      </div>
      
      <Card>
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'list'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Participants List
            </button>
            <button
              onClick={() => setActiveTab('demographics')}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'demographics'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Settings className="h-4 w-4 inline mr-2" />
              Edit Demographics Survey
            </button>
          </div>
        </div>
        
        <CardContent className="p-6">
          {activeTab === 'list' && (
            <div className="space-y-4">
              {participants.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <p className="text-gray-500 mb-4">No participants yet</p>
                    <Link to={`/projects/${id}/participants/new`}>
                      <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Add First Participant
                      </Button>
                    </Link>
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
                            {participant.isSynthetic && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                Synthetic
                              </span>
                            )}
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
                            <Link to={`/projects/${id}/participants/${participant.id}/edit`}>
                              <Button
                                variant="outline"
                                size="sm"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                            </Link>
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
          )}
          
          {activeTab === 'demographics' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Participant Demographics Configuration</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Use the form builder below to create and edit demographic fields for participants. 
                  Changes are saved automatically.
                </p>
                <DemographicsBuilder
                  value={project.customDemographicFields || []}
                  onChange={(fields: DemographicField[]) => {
                    updateProject(project.id, {
                      customDemographicFields: fields,
                      demographicTemplate: 'custom'
                    })
                    toast.success('Demographics updated', { duration: 2000 })
                  }}
                  height="600px"
                />
                {project.customDemographicFields && project.customDemographicFields.length > 0 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm text-green-800">
                      <strong>{project.customDemographicFields.length}</strong> demographic field(s) configured
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
