import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide } from '@/types'
import { toast } from 'sonner'

// SurveyJS will be loaded dynamically
declare global {
  interface Window {
    SurveyCreator: any;
    SurveyCreatorComponent: any;
  }
}

interface SurveyDesignerProps {
  projectId: string
}

export default function InterviewGuideDesigner({ projectId }: SurveyDesignerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const creatorRef = useRef<any>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  
  useEffect(() => {
    // Load SurveyJS Creator dynamically
    const loadSurveyJS = async () => {
      if (window.SurveyCreator) {
        initializeCreator()
        return
      }
      
      // In a real app, you would load SurveyJS from CDN or npm
      // For now, we'll create a placeholder
      setIsLoaded(true)
    }
    
    loadSurveyJS()
  }, [projectId])
  
  const initializeCreator = () => {
    if (!containerRef.current || !window.SurveyCreator) return
    
    const creator = new window.SurveyCreator({
      showLogicTab: false,
      showTranslationTab: false,
    })
    
    // Load existing guide
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    const existingGuide = guides.find(g => g.projectId === projectId && g.isActive)
    if (existingGuide) {
      creator.JSON = existingGuide.surveyJson
    }
    
    creatorRef.current = creator
    
    // Render creator
    if (window.SurveyCreatorComponent && containerRef.current) {
      // This would render the SurveyJS Creator component
      // For now, we'll show a placeholder
    }
    
    setIsLoaded(true)
  }
  
  const handleSave = () => {
    if (!creatorRef.current) {
      toast.error('SurveyJS Creator not initialized. Please install survey-creator-react package.')
      return
    }
    
    const surveyJson = creatorRef.current.JSON
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    
    // Deactivate previous versions
    guides.forEach(g => {
      if (g.projectId === projectId) g.isActive = false
    })
    
    const newGuide: InterviewGuide = {
      id: crypto.randomUUID(),
      projectId,
      version: guides.filter(g => g.projectId === projectId).length + 1,
      surveyJson,
      interviewerNotes: {},
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    
    guides.push(newGuide)
    setStoredData(STORAGE_KEYS.GUIDES, guides)
    toast.success('Interview guide saved')
  }
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Interview Guide Designer</h3>
        <div className="flex gap-2">
          <Button variant="outline">Preview</Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </div>
      
      <div 
        ref={containerRef}
        className="border rounded-lg p-8 bg-gray-50 min-h-[600px] flex items-center justify-center"
      >
        {!isLoaded ? (
          <div className="text-center">
            <p className="text-gray-500 mb-2">Loading SurveyJS Creator...</p>
            <p className="text-sm text-gray-400">
              Note: SurveyJS Creator requires the survey-creator-react package to be installed.
            </p>
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <p className="mb-2">SurveyJS Creator will be embedded here</p>
            <p className="text-sm">
              To enable full functionality, ensure survey-creator-react is installed and configured.
            </p>
            <p className="text-xs mt-4 text-gray-400">
              The creator allows you to design cognitive debriefing interview guides with custom question types.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
