import { useEffect, useRef, useState } from 'react'
import { Model } from 'survey-core'
import { Survey } from 'survey-react-ui'
import 'survey-core/defaultV2.min.css'
import { getSurveyThemeForCreator } from '@/lib/surveyTheme'
import defaultSurvey from '@/data/default-survey.json'

interface DemographicsSurveyProps {
  surveyJson?: any
  initialData?: Record<string, any>
  onComplete?: (data: Record<string, any>) => void
  onUpdate?: (data: Record<string, any>) => void
  onFieldChange?: (field: string, oldValue: any, newValue: any) => void
}

export default function DemographicsSurvey({
  surveyJson,
  initialData,
  onComplete,
  onUpdate,
  onFieldChange,
}: DemographicsSurveyProps) {
  const surveyRef = useRef<Model | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [surveyModel, setSurveyModel] = useState<Model | null>(null)
  const lastInitialDataRef = useRef<string>('')
  const isUserInputRef = useRef(false)
  const previousValuesRef = useRef<Record<string, any>>({})
  const hasInitializedRef = useRef(false)
  const surveyJsonRef = useRef<string>('')
  
  // Create survey model only once or when surveyJson changes
  useEffect(() => {
    const currentSurveyJson = JSON.stringify(surveyJson || defaultSurvey)
    
    // Only recreate if surveyJson actually changed
    if (surveyRef.current && surveyJsonRef.current === currentSurveyJson) {
      // Survey already exists and JSON hasn't changed, just update handlers
      updateEventHandlers()
      return
    }
    
    // Reset initialization flag when creating new survey
    hasInitializedRef.current = false
    
    // Use provided survey JSON or default
    const json = surveyJson || JSON.parse(JSON.stringify(defaultSurvey))
    
    // Apply shared theme (primary #2563eb, secondary #9333ea, white background)
    json.theme = JSON.parse(JSON.stringify(getSurveyThemeForCreator()))
    
    // Create survey model
    const survey = new Model(json)
    
    // Set initial data if provided
    if (initialData && Object.keys(initialData).length > 0) {
      survey.data = initialData
      lastInitialDataRef.current = JSON.stringify(initialData)
      previousValuesRef.current = { ...initialData }
      hasInitializedRef.current = true
    }
    
    surveyRef.current = survey
    surveyJsonRef.current = currentSurveyJson
    setSurveyModel(survey)
    
    // Set up event handlers
    updateEventHandlers()
    
    function updateEventHandlers() {
      const survey = surveyRef.current
      if (!survey) return
      
      // Clear existing handlers
      survey.onComplete.clear()
      survey.onValueChanged.clear()
      
      // Handle completion
      if (onComplete) {
        survey.onComplete.add((sender) => {
          onComplete(sender.data)
        })
      }
      
      // Handle value changes
      if (onUpdate || onFieldChange) {
        survey.onValueChanged.add((sender, options) => {
          // Mark as user input to prevent updating from props
          isUserInputRef.current = true
          
          // Track field changes for history
          if (onFieldChange && options.name) {
            const fieldName = options.name
            const oldValue = previousValuesRef.current[fieldName]
            const newValue = sender.data[fieldName]
            
            // Only trigger if value actually changed
            if (oldValue !== newValue) {
              onFieldChange(fieldName, oldValue, newValue)
            }
          }
          
          // Update all previous values
          previousValuesRef.current = { ...sender.data }
          
          // Call onUpdate but don't update formData in parent (prevents re-render)
          if (onUpdate) {
            onUpdate(sender.data)
          }
          
          // Reset flag after a short delay
          setTimeout(() => {
            isUserInputRef.current = false
          }, 50)
        })
      }
    }
    
    return () => {
      if (surveyRef.current) {
        surveyRef.current.onComplete.clear()
        surveyRef.current.onValueChanged.clear()
      }
    }
  }, [surveyJson]) // Only depend on surveyJson, not callbacks
  
  // Update event handlers when callbacks change (without recreating survey)
  useEffect(() => {
    if (!surveyRef.current) return
    
    const survey = surveyRef.current
    
    // Clear existing handlers
    survey.onComplete.clear()
    survey.onValueChanged.clear()
    
    // Handle completion
    if (onComplete) {
      survey.onComplete.add((sender) => {
        onComplete(sender.data)
      })
    }
    
    // Handle value changes
    if (onUpdate || onFieldChange) {
      survey.onValueChanged.add((sender, options) => {
        // Mark as user input to prevent updating from props
        isUserInputRef.current = true
        
        // Track field changes for history
        if (onFieldChange && options.name) {
          const fieldName = options.name
          const oldValue = previousValuesRef.current[fieldName]
          const newValue = sender.data[fieldName]
          
          // Only trigger if value actually changed
          if (oldValue !== newValue) {
            onFieldChange(fieldName, oldValue, newValue)
          }
        }
        
        // Update all previous values
        previousValuesRef.current = { ...sender.data }
        
        // Call onUpdate but don't update formData in parent (prevents re-render)
        if (onUpdate) {
          onUpdate(sender.data)
        }
        
        // Reset flag after a short delay
        setTimeout(() => {
          isUserInputRef.current = false
        }, 50)
      })
    }
  }, [onComplete, onUpdate, onFieldChange])
  
  // Set initial data when survey is first created or when initialData changes (for random data generation)
  useEffect(() => {
    if (!surveyRef.current) return
    
    // If initialData is empty, don't update
    if (!initialData || Object.keys(initialData).length === 0) {
      // If we haven't initialized yet and there's no initialData, mark as initialized
      if (!hasInitializedRef.current) {
        hasInitializedRef.current = true
      }
      return
    }
    
    // On first initialization, set the data
    if (!hasInitializedRef.current) {
      surveyRef.current.data = initialData
      lastInitialDataRef.current = JSON.stringify(initialData)
      previousValuesRef.current = { ...initialData }
      hasInitializedRef.current = true
      return
    }
    
    // After initialization, only update if:
    // 1. User is not currently typing
    // 2. initialData is different from what we last set (for random data generation)
    if (isUserInputRef.current) return
    
    const currentDataStr = JSON.stringify(initialData)
    
    // Only update if initialData is different from what we last set
    // This handles random data generation, but prevents updates during user typing or when editing
    if (currentDataStr !== lastInitialDataRef.current) {
      // Update the survey data
      surveyRef.current.data = initialData
      lastInitialDataRef.current = currentDataStr
      previousValuesRef.current = { ...initialData }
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
