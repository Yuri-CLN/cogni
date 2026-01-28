import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react'
import 'survey-core/defaultV2.min.css'
import 'survey-creator-core/survey-creator-core.min.css'
import { getCreatorThemeForCreatorUI, getSurveyThemeForCreator } from '@/lib/surveyTheme'
import { getStoredData, setStoredData, STORAGE_KEYS } from '@/lib/storage'
import { InterviewGuide } from '@/types'
import { toast } from 'sonner'

type Mode = 'design' | 'template-open' | 'template-detailed'

export default function InterviewGuidePage() {
  const { id } = useParams<{ id: string }>()
  const { projects } = useProjects()
  const [mode, setMode] = useState<Mode>('design')
  const [creator, setCreator] = useState<SurveyCreator | null>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  
  const project = projects.find(p => p.id === id)
  
  useEffect(() => {
    if (!project || !id) return
    
    // Initialize SurveyJS Creator
    const surveyCreator = new SurveyCreator({
      showLogicTab: false,
      showTranslationTab: false,
      showDesignerTab: true,
      showTestSurveyTab: false,
      showJSONEditorTab: true,
      showEmbededSurveyTab: false,
      showThemeTab: false,
    })

    // Customize Creator UI first screen (Designer tab, tabs bar, editable layout) — primary #2563eb, secondary #9333ea, background #f8fafc
    surveyCreator.applyCreatorTheme(getCreatorThemeForCreatorUI())
    
    // Load existing guide if available
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    const existingGuide = guides.find(g => g.projectId === id && g.isActive)
    if (existingGuide) {
      surveyCreator.JSON = existingGuide.surveyJson
    }
    
    // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
    surveyCreator.theme = getSurveyThemeForCreator()
    setCreator(surveyCreator)
    setIsInitialized(true)
    
    return () => {
      if (surveyCreator) {
        surveyCreator.onModified.clear()
      }
    }
  }, [project, id])
  
  const handleSave = () => {
    if (!creator || !id) return
    
    const surveyJson = creator.JSON
    const guides = getStoredData<InterviewGuide[]>(STORAGE_KEYS.GUIDES, [])
    
    // Deactivate previous versions
    guides.forEach(g => {
      if (g.projectId === id) g.isActive = false
    })
    
    const newGuide: InterviewGuide = {
      id: crypto.randomUUID(),
      projectId: id,
      version: guides.filter(g => g.projectId === id).length + 1,
      surveyJson,
      interviewerNotes: {},
      isActive: true,
      createdAt: new Date().toISOString(),
    }
    
    guides.push(newGuide)
    setStoredData(STORAGE_KEYS.GUIDES, guides)
    toast.success('Interview guide saved')
  }
  
  const applyOpenQuestionsTemplate = () => {
    if (!creator || !project?.scale) {
      toast.error('Scale is required to generate template')
      return
    }
    
    const pages: any[] = []
    const elements: any[] = []
    
    project.scale.items.forEach((item, index) => {
      elements.push({
        type: 'html',
        name: `item_${item.itemId}_header`,
        html: `<h3>Item ${item.itemId}</h3><p><strong>${item.itemText}</strong></p>`,
      })
      
      elements.push({
        type: 'comment',
        name: `item_${item.itemId}_comments`,
        title: 'Please share your thoughts about this question:',
        isRequired: false,
      })
    })
    
    pages.push({
      name: 'page1',
      elements: elements,
    })
    
    creator.JSON = {
      title: 'Cognitive Debriefing Interview - Open Questions',
      pages: pages,
    }
    
    setMode('design')
    toast.success('Open questions template applied')
  }
  
  const applyDetailedTemplate = () => {
    if (!creator || !project?.scale) {
      toast.error('Scale is required to generate template')
      return
    }
    
    const questionTemplates = [
      {
        name: 'comprehension',
        title: 'Comprehension',
        description: 'Assess understanding of item text',
        question: 'What do you think this question is asking you?',
      },
      {
        name: 'paraphrase',
        title: 'Paraphrase',
        description: 'Verify interpretation through restatement',
        question: 'Can you put this question in your own words?',
      },
      {
        name: 'response_process',
        title: 'Response Process',
        description: 'Understand cognitive process for answering',
        question: 'How did you decide on your answer? What were you thinking about?',
      },
      {
        name: 'response_option_probe',
        title: 'Response Option Probe',
        description: 'Explore understanding of scale anchors',
        question: 'What does [response option] mean to you? How is it different from [other option]?',
      },
      {
        name: 'relevance',
        title: 'Relevance',
        description: 'Assess item applicability to patient experience',
        question: 'Is this question relevant to your experience with [condition]?',
      },
      {
        name: 'completeness',
        title: 'Completeness',
        description: 'Identify missing concepts',
        question: 'Is there anything about [concept] that this questionnaire doesn\'t ask about but should?',
      },
      {
        name: 'difficulty',
        title: 'Difficulty',
        description: 'Identify problematic items',
        question: 'Were any questions confusing or hard to answer? Which ones and why?',
      },
      {
        name: 'suggestion',
        title: 'Suggestion',
        description: 'Gather improvement ideas',
        question: 'How would you change this question to make it clearer?',
      },
    ]
    
    const pages: any[] = []
    
    // Create a separate page for each scale item
    project.scale.items.forEach((item) => {
      const elements: any[] = []
      
      // Item header
      elements.push({
        type: 'html',
        name: `item_${item.itemId}_header`,
        html: `<h2>Item ${item.itemId}</h2><p><strong>${item.itemText}</strong></p>${item.concept ? `<p><em>Concept: ${item.concept}</em></p>` : ''}`,
      })
      
      // Add all question templates for this item
      questionTemplates.forEach((template) => {
        elements.push({
          type: 'comment',
          name: `item_${item.itemId}_${template.name}`,
          title: `${template.title}: ${template.question}`,
          description: template.description,
          isRequired: false,
        })
      })
      
      // Each item gets its own page
      pages.push({
        name: `item_${item.itemId}_page`,
        title: `Item ${item.itemId}`,
        elements: elements,
      })
    })
    
    creator.JSON = {
      title: 'Cognitive Debriefing Interview - Detailed Questions',
      pages: pages,
    }
    
    setMode('design')
    toast.success(`Detailed template applied: ${pages.length} pages created (one per item)`)
  }
  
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
        <h1 className="text-2xl font-bold text-gray-900">Design Interview Guide</h1>
        <p className="text-sm text-gray-600 mt-1">{project.name}</p>
      </div>
      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Interview Guide Designer</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setMode('template-open')}>
                Apply Template: Open Questions
              </Button>
              <Button variant="outline" onClick={() => setMode('template-detailed')}>
                Apply Template: Detailed Questions
              </Button>
              {creator && (
                <Button onClick={handleSave}>
                  Save Guide
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {mode === 'template-open' && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <h3 className="font-semibold mb-2">Open Questions Template</h3>
              <p className="text-sm text-gray-700 mb-4">
                This template will create a free-text comment field for each scale item, 
                allowing participants to share their thoughts freely.
              </p>
              <div className="flex gap-2">
                <Button onClick={applyOpenQuestionsTemplate} size="sm">
                  Apply Template
                </Button>
                <Button variant="outline" onClick={() => setMode('design')} size="sm">
                  Cancel
                </Button>
              </div>
            </div>
          )}
          
          {mode === 'template-detailed' && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
              <h3 className="font-semibold mb-2">Detailed Questions Template</h3>
              <p className="text-sm text-gray-700 mb-4">
                This template will create a comprehensive set of questions for each scale item, 
                including: Comprehension, Paraphrase, Response Process, Response Option Probe, 
                Relevance, Completeness, Difficulty, and Suggestion.
              </p>
              <div className="flex gap-2">
                <Button onClick={applyDetailedTemplate} size="sm">
                  Apply Template
                </Button>
                <Button variant="outline" onClick={() => setMode('design')} size="sm">
                  Cancel
                </Button>
              </div>
            </div>
          )}
          
          {isInitialized && creator ? (
            <div className="border rounded-lg overflow-hidden bg-white" style={{ minHeight: '600px' }}>
              <SurveyCreatorComponent creator={creator} />
            </div>
          ) : (
            <div className="border rounded-lg p-8 bg-gray-50 min-h-[600px] flex items-center justify-center">
              <div className="text-center">
                <p className="text-gray-500 mb-2">Loading SurveyJS Creator...</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
