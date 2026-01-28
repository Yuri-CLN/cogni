import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { Card, CardContent } from '@/components/ui/card'

export default function EvidencePage() {
  const { id } = useParams<{ id: string }>()
  const { projects } = useProjects()
  
  const project = projects.find(p => p.id === id)
  
  if (!project) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Project not found</p>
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
        <h1 className="text-2xl font-bold text-gray-900">Manage Evidence</h1>
        <p className="text-sm text-gray-600 mt-1">{project.name}</p>
      </div>
      
      <Card>
        <CardContent className="p-6">
          <p className="text-gray-500">Evidence management functionality coming soon...</p>
        </CardContent>
      </Card>
    </div>
  )
}
