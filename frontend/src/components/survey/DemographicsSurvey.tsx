import { useEffect, useRef, useState } from 'react'
import { Model } from 'survey-core'
import { Survey } from 'survey-react-ui'
import 'survey-core/defaultV2.min.css'
import defaultSurvey from '@/data/default-survey.json'
import defaultTheme from '@/data/default-survey-theme.json'

interface DemographicsSurveyProps {
  surveyJson?: any
  initialData?: Record<string, any>
  onComplete?: (data: Record<string, any>) => void
  onUpdate?: (data: Record<string, any>) => void
}

export default function DemographicsSurvey({
  surveyJson,
  initialData,
  onComplete,
  onUpdate,
}: DemographicsSurveyProps) {
  const surveyRef = useRef<Model | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [surveyModel, setSurveyModel] = useState<Model | null>(null)
  
  useEffect(() => {
    // Use provided survey JSON or default
    const json = surveyJson || JSON.parse(JSON.stringify(defaultSurvey))
    
    // Apply theme
    if (defaultTheme) {
      json.theme = JSON.parse(JSON.stringify(defaultTheme))
    }
    
    // Create survey model
    const survey = new Model(json)
    
    // Set initial data if provided
    if (initialData && Object.keys(initialData).length > 0) {
      survey.data = initialData
    }
    
    // Handle completion
    if (onComplete) {
      survey.onComplete.add((sender) => {
        onComplete(sender.data)
      })
    }
    
    // Handle value changes for real-time updates
    if (onUpdate) {
      survey.onValueChanged.add((sender) => {
        onUpdate(sender.data)
      })
    }
    
    surveyRef.current = survey
    setSurveyModel(survey)
    
    return () => {
      if (surveyRef.current) {
        surveyRef.current.onComplete.clear()
        surveyRef.current.onValueChanged.clear()
      }
    }
  }, [surveyJson, onComplete, onUpdate])
  
  // Update survey data when initialData changes (for random data generation)
  useEffect(() => {
    if (surveyRef.current && initialData && Object.keys(initialData).length > 0) {
      surveyRef.current.data = initialData
    }
  }, [initialData])
  
  if (!surveyModel) {
    return (
      <div className="p-4 text-center text-gray-500">
        Loading survey...
      </div>
    )
  }
  
  return (
    <div ref={containerRef} className="survey-container">
      <Survey model={surveyModel} />
    </div>
  )
}
