import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, MoreVertical } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { Project } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

export default function ProjectListPage() {
  const { projects, deleteProject, duplicateProject } = useProjects()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  
  const filteredProjects = useMemo(() => {
    let filtered = projects
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter)
    }
    
    return filtered.sort((a, b) => 
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
  }, [projects, searchQuery, statusFilter])
  
  const handleDelete = (project: Project) => {
    if (confirm(`Are you sure you want to delete "${project.name}"?`)) {
      deleteProject(project.id)
      toast.success('Project deleted')
    }
  }
  
  const handleDuplicate = (project: Project) => {
    duplicateProject(project.id)
    toast.success('Project duplicated')
  }
  
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Cognitive Debriefs</h1>
        <Link to="/projects/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Cognitive Debrief
          </Button>
        </Link>
      </div>
      
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search cognitive debriefs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>
        </select>
      </div>
      
      {filteredProjects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500 mb-4">
              {projects.length === 0 
                ? "No cognitive debriefs yet. Create your first cognitive debrief to get started."
                : "No cognitive debriefs match your filters."
              }
            </p>
            {projects.length === 0 && (
              <Link to="/projects/new">
                <Button>Create your first cognitive debrief</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredProjects.map((project) => (
            <Card key={project.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Link to={`/projects/${project.id}`}>
                      <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600">
                        {project.name}
                      </h3>
                    </Link>
                    <div className="mt-2 flex items-center gap-4 text-sm text-gray-500">
                      <span>{project.targetLanguageLabel}</span>
                      {project.targetDate && (
                        <span>• Due: {formatDate(project.targetDate)}</span>
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <StatusBadge status={project.status} />
                      {project.scale && (
                        <span className="text-sm text-gray-600">
                          {project.scale.items.length} items
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="relative group">
                    <button className="p-2 hover:bg-gray-100 rounded-md">
                      <MoreVertical className="h-5 w-5 text-gray-400" />
                    </button>
                    <div className="absolute right-0 mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                      <div className="py-1">
                        <Link
                          to={`/projects/${project.id}/setup`}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDuplicate(project)}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          Duplicate
                        </button>
                        <button
                          onClick={() => handleDelete(project)}
                          className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
