import { useEffect, useRef, useState } from 'react'
import { SurveyCreator, SurveyCreatorComponent } from 'survey-creator-react'
import 'survey-core/defaultV2.min.css'
import 'survey-creator-core/survey-creator-core.min.css'
import { getCreatorThemeForCreatorUI, getSurveyThemeForCreator } from '@/lib/surveyTheme'
import { DemographicField } from '@/types'
import defaultSurvey from '@/data/default-survey.json'

interface DemographicsBuilderProps {
  value?: DemographicField[]
  onChange: (fields: DemographicField[]) => void
  height?: string
}

export default function DemographicsBuilder({ 
  value = [], 
  onChange,
  height = '600px'
}: DemographicsBuilderProps) {
  const creatorRef = useRef<SurveyCreator | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  useEffect(() => {
    if (isInitialized) return
    
    try {
      // Initialize SurveyJS Creator
      const creator = new SurveyCreator({
        showLogicTab: false,
        showTranslationTab: false,
        showDesignerTab: true,
        showTestSurveyTab: false,
        showJSONEditorTab: true,
        showEmbededSurveyTab: false,
        showThemeTab: false,
      })

      // Customize Creator UI first screen (Designer tab, tabs bar, editable layout) — primary #2563eb, secondary #9333ea, background #f8fafc
      creator.applyCreatorTheme(getCreatorThemeForCreatorUI())
      
      // Use default survey JSON and shared theme (primary #2563eb, secondary #9333ea, background #f8fafc)
      const surveyTheme = getSurveyThemeForCreator()
      const surveyJson = JSON.parse(JSON.stringify(defaultSurvey)) as Record<string, unknown>
      surveyJson.theme = JSON.parse(JSON.stringify(surveyTheme))
      
      creator.JSON = surveyJson
      creator.theme = JSON.parse(JSON.stringify(surveyTheme))
      
      // Listen for changes
      let timeoutId: NodeJS.Timeout
      creator.onModified.add((sender: SurveyCreator) => {
        clearTimeout(timeoutId)
        timeoutId = setTimeout(() => {
          try {
            const currentJson = sender.JSON
            // Convert survey JSON to DemographicField[] for onChange callback
            const fields: DemographicField[] = []
            if (currentJson.pages && currentJson.pages[0] && currentJson.pages[0].elements) {
              currentJson.pages[0].elements.forEach((element: any, index: number) => {
                let fieldType: DemographicField['type'] = 'text'
                let options: string[] | undefined = undefined
                
                switch (element.type) {
                  case 'number':
                    fieldType = 'number'
                    break
                  case 'date':
                    fieldType = 'date'
                    break
                  case 'radiogroup':
                  case 'dropdown':
                    fieldType = 'select'
                    if (Array.isArray(element.choices)) {
                      options = element.choices.map((c: any) => 
                        typeof c === 'string' ? c : c.text || c.value || String(c)
                      )
                    }
                    break
                  case 'checkbox':
                    fieldType = 'multiselect'
                    if (Array.isArray(element.choices)) {
                      options = element.choices.map((c: any) => 
                        typeof c === 'string' ? c : c.text || c.value || String(c)
                      )
                    }
                    break
                  default:
                    fieldType = 'text'
                }
                
                fields.push({
                  id: element.name || `field_${index}`,
                  name: element.name || `field_${index}`,
                  label: element.title || element.name || `Field ${index + 1}`,
                  type: fieldType,
                  options: options,
                  required: element.isRequired || false,
                })
              })
            }
            onChange(fields)
          } catch (error) {
            console.error('Error converting survey JSON:', error)
          }
        }, 300)
      })
      
      creatorRef.current = creator
      setIsInitialized(true)
      setError(null)
      
      return () => {
        if (creatorRef.current) {
          creatorRef.current.onModified.clear()
        }
        if (timeoutId) {
          clearTimeout(timeoutId)
        }
      }
    } catch (err: any) {
      console.error('Error initializing SurveyJS Creator:', err)
      setError(err?.message || 'Failed to initialize SurveyJS Creator')
      setIsInitialized(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  
  if (error) {
    return (
      <div className="border rounded-lg p-8 bg-red-50" style={{ height }}>
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-red-600 font-medium mb-2">Error loading SurveyJS Creator</p>
          <p className="text-sm text-red-500">{error}</p>
        </div>
      </div>
    )
  }
  
  if (!isInitialized || !creatorRef.current) {
    return (
      <div className="border rounded-lg p-8 bg-gray-50" style={{ height }}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-gray-500 mb-2">Loading SurveyJS Creator...</p>
            <div className="animate-pulse text-xs text-gray-400">Please wait</div>
          </div>
        </div>
      </div>
    )
  }
  
  return (
    <div 
      ref={containerRef}
      className="border rounded-lg overflow-hidden bg-white" 
      style={{ height, minHeight: height }}
    >
      {creatorRef.current && (
        <SurveyCreatorComponent creator={creatorRef.current} />
      )}
    </div>
  )
}
