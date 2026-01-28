import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { FileDropzone } from '@/components/shared/FileDropzone'
import { validateScaleJson, transformScaleJson } from '@/lib/validators'
import { toast } from 'sonner'
import InterviewGuideDesigner from '@/components/survey/SurveyDesigner'
import DemographicsBuilder from '@/components/survey/DemographicsBuilder'
import { DemographicField } from '@/types'

type Tab = 'overview' | 'scale' | 'documents' | 'demographics' | 'guide'

export default function ProjectSetupPage() {
  const { id } = useParams<{ id: string }>()
  const { projects, updateProject } = useProjects()
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  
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
  
  const [formData, setFormData] = useState({
    name: project.name,
    sponsor: project.sponsor || '',
    targetDate: project.targetDate || '',
    status: project.status,
  })
  
  const handleSaveOverview = () => {
    updateProject(project.id, formData)
    toast.success('Project updated')
  }
  
  const handleScaleUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string)
        const validation = validateScaleJson(json)
        
        if (!validation.valid) {
          toast.error('Invalid scale JSON: ' + validation.errors.join(', '))
          return
        }
        
        const scale = transformScaleJson(json)
        updateProject(project.id, { scale })
        toast.success('Scale uploaded successfully')
      } catch (error) {
        toast.error('Failed to parse JSON file')
      }
    }
    reader.readAsText(file)
  }
  
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'scale', label: 'Scale' },
    { id: 'documents', label: 'Documents' },
    { id: 'demographics', label: 'Demographics' },
    { id: 'guide', label: 'Interview Guide' },
  ]
  
  return (
    <div>
      <div className="mb-6">
        <Link to={`/projects/${id}`} className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Project
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
      </div>
      
      <Card>
        <div className="border-b border-gray-200">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        
        <CardContent className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-4 max-w-2xl">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Language
                </label>
                <Input
                  value={`${project.targetLanguageLabel} (${project.targetLanguage})`}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-gray-500 mt-1">Cannot change</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sponsor
                </label>
                <Input
                  value={formData.sponsor}
                  onChange={(e) => setFormData(prev => ({ ...prev, sponsor: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Completion Date
                </label>
                <Input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full h-10 rounded-md border border-gray-300 px-3"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              
              <div className="pt-4">
                <Button onClick={handleSaveOverview}>Save Changes</Button>
              </div>
            </div>
          )}
          
          {activeTab === 'scale' && (
            <div className="space-y-6">
              {project.scale ? (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{project.scale.scaleName}</h3>
                      <p className="text-sm text-gray-600">
                        Language: {project.scale.language} • Version: {project.scale.version || 'N/A'} • {project.scale.items.length} items
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => {
                        if (confirm('Replace existing scale?')) {
                          // Will be handled by upload
                        }
                      }}>
                        Replace
                      </Button>
                      <Button variant="destructive" onClick={() => {
                        if (confirm('Remove scale?')) {
                          updateProject(project.id, { scale: null })
                          toast.success('Scale removed')
                        }
                      }}>
                        Remove
                      </Button>
                    </div>
                  </div>
                  
                  <div className="border rounded-md overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item Text</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Concept</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {project.scale.items.slice(0, 10).map((item) => (
                          <tr key={item.itemId}>
                            <td className="px-4 py-3 text-sm font-medium">{item.itemId}</td>
                            <td className="px-4 py-3 text-sm">{item.itemText}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{item.concept || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {project.scale.items.length > 10 && (
                      <div className="px-4 py-2 text-sm text-gray-500 text-center bg-gray-50">
                        Showing 10 of {project.scale.items.length} items
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4">
                    <h4 className="font-medium mb-2">Upload New Scale</h4>
                    <FileDropzone
                      accept=".json"
                      maxSize={5 * 1024 * 1024}
                      onFile={handleScaleUpload}
                      onError={(msg) => toast.error(msg)}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-gray-500 mb-4">No scale uploaded yet</p>
                  <FileDropzone
                    accept=".json"
                    maxSize={5 * 1024 * 1024}
                    onFile={handleScaleUpload}
                    onError={(msg) => toast.error(msg)}
                  />
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'documents' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Concept Elaboration Document</h3>
                <p className="text-sm text-gray-500 mb-4">No document uploaded</p>
                <FileDropzone
                  accept=".docx,.pdf"
                  maxSize={10 * 1024 * 1024}
                  onFile={(file) => {
                    // TODO: Implement document upload
                    toast.info('Document upload coming soon')
                  }}
                  onError={(msg) => toast.error(msg)}
                />
              </div>
              
              <div>
                <h3 className="text-lg font-semibold mb-4">Supporting Documents</h3>
                <FileDropzone
                  accept=".pdf,.docx"
                  maxSize={10 * 1024 * 1024}
                  onFile={(file) => {
                    // TODO: Implement document upload
                    toast.info('Document upload coming soon')
                  }}
                  onError={(msg) => toast.error(msg)}
                />
              </div>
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
          
          {activeTab === 'guide' && (
            <div>
              <InterviewGuideDesigner projectId={project.id} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
