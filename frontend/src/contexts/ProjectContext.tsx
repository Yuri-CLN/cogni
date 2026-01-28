import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Project, CreateProjectInput } from '@/types'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'

interface ProjectContextType {
  projects: Project[]
  currentProject: Project | null
  
  createProject: (data: CreateProjectInput) => Project
  updateProject: (id: string, data: Partial<Project>) => void
  deleteProject: (id: string) => void
  duplicateProject: (id: string) => Project
  setCurrentProject: (id: string | null) => void
}

const ProjectContext = createContext<ProjectContextType | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  // Initialize from localStorage immediately using lazy initialization
  const [projects, setProjects] = useState<Project[]>(() => {
    return getStoredData<Project[]>(STORAGE_KEYS.PROJECTS, [])
  })
  const [currentProject, setCurrentProjectState] = useState<Project | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  
  // Mark as initialized after first render to prevent overwriting on mount
  useEffect(() => {
    setIsInitialized(true)
  }, [])
  
  // Persist to localStorage on change (but only after initial load)
  useEffect(() => {
    if (isInitialized) {
      setStoredData(STORAGE_KEYS.PROJECTS, projects)
    }
  }, [projects, isInitialized])
  
  const createProject = (data: CreateProjectInput): Project => {
    const project: Project = {
      id: crypto.randomUUID(),
      ...data,
      status: 'draft',
      scale: data.scale || null,
      expectedNumberOfParticipants: data.expectedNumberOfParticipants,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setProjects(prev => [...prev, project])
    return project
  }
  
  const updateProject = (id: string, data: Partial<Project>) => {
    setProjects(prev => prev.map(p => 
      p.id === id 
        ? { ...p, ...data, updatedAt: new Date().toISOString() }
        : p
    ))
    if (currentProject?.id === id) {
      setCurrentProjectState(prev => prev ? { ...prev, ...data, updatedAt: new Date().toISOString() } : null)
    }
  }
  
  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id))
    if (currentProject?.id === id) {
      setCurrentProjectState(null)
    }
  }
  
  const duplicateProject = (id: string): Project => {
    const project = projects.find(p => p.id === id)
    if (!project) throw new Error('Project not found')
    
    const duplicated: Project = {
      ...project,
      id: crypto.randomUUID(),
      name: `${project.name} (Copy)`,
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setProjects(prev => [...prev, duplicated])
    return duplicated
  }
  
  const setCurrentProject = (id: string | null) => {
    if (id === null) {
      setCurrentProjectState(null)
    } else {
      const project = projects.find(p => p.id === id)
      setCurrentProjectState(project || null)
    }
  }
  
  return (
    <ProjectContext.Provider value={{
      projects,
      currentProject,
      createProject,
      updateProject,
      deleteProject,
      duplicateProject,
      setCurrentProject,
    }}>
      {children}
    </ProjectContext.Provider>
  )
}

export function useProjects() {
  const context = useContext(ProjectContext)
  if (!context) {
    throw new Error('useProjects must be used within ProjectProvider')
  }
  return context
}
