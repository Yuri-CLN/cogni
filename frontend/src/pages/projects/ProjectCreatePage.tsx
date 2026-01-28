import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Download } from 'lucide-react'
import { useProjects } from '@/contexts/ProjectContext'
import { CreateProjectInput, Scale, DemographicField } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileDropzone } from '@/components/shared/FileDropzone'
import { languages } from '@/data/languages'
import { validateScaleJson, transformScaleJson } from '@/lib/validators'
import { toast } from 'sonner'
import sampleScale from '@/data/sample-scale-medication-adherence.json'
import DemographicsBuilder from '@/components/survey/DemographicsBuilder'

type Step = 1 | 2 | 3

export default function ProjectCreatePage() {
  const navigate = useNavigate()
  const { createProject } = useProjects()
  const [step, setStep] = useState<Step>(1)
  
  const [formData, setFormData] = useState<Partial<CreateProjectInput>>({
    name: '',
    targetLanguage: '',
    targetLanguageLabel: '',
    targetDate: '',
    expectedNumberOfParticipants: undefined,
    scale: null,
    demographicTemplate: 'custom',
    customDemographicFields: [],
  })
  
  const [scaleError, setScaleError] = useState<string | null>(null)
  
  const handleNext = () => {
    if (step === 1) {
      // Only name and target language are required
      if (!formData.name || !formData.targetLanguage) {
        toast.error('Please fill in Project Name and Target Language')
        return
      }
      setStep(2)
    } else if (step === 2) {
      setStep(3)
    }
  }
  
  const handleBack = () => {
    if (step > 1) {
      setStep((step - 1) as Step)
    }
  }
  
  const handleFileUpload = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string)
        const validation = validateScaleJson(json)
        
        if (!validation.valid) {
          setScaleError(validation.errors.join('\n'))
          return
        }
        
        const scale = transformScaleJson(json)
        setFormData(prev => ({ ...prev, scale }))
        setScaleError(null)
        toast.success('Scale uploaded successfully')
      } catch (error) {
        setScaleError('Invalid JSON file')
      }
    }
    reader.readAsText(file)
  }
  
  const handleDownloadSample = () => {
    const jsonString = JSON.stringify(sampleScale, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'sample-medication-adherence-scale.json'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success('Sample file downloaded')
  }
  
  const handleCreate = () => {
    if (!formData.name || !formData.targetLanguage) {
      toast.error('Please fill in all required fields')
      return
    }
    
    const project = createProject({
      name: formData.name!,
      targetLanguage: formData.targetLanguage!,
      targetLanguageLabel: formData.targetLanguageLabel!,
      targetDate: formData.targetDate || undefined,
      expectedNumberOfParticipants: formData.expectedNumberOfParticipants,
      scale: formData.scale || null,
      demographicTemplate: formData.demographicTemplate || 'minimal',
      customDemographicFields: formData.customDemographicFields || [],
    })
    
    toast.success('Cognitive debrief created successfully')
    navigate(`/projects/${project.id}`)
  }
  
  const selectedLanguage = languages.find(l => l.code === formData.targetLanguage)
  
  const handleDemographicsChange = (fields: DemographicField[]) => {
    setFormData(prev => ({ 
      ...prev, 
      customDemographicFields: fields,
      demographicTemplate: 'custom'
    }))
  }
  
  return (
    <div className="max-w-3xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Create New Cognitive Debrief</CardTitle>
          <div className="flex items-center gap-2 mt-4">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                {step > 1 ? '✓' : '1'}
              </div>
              <span className="text-sm font-medium">Basic Info</span>
            </div>
            <div className="flex-1 h-px bg-gray-200" />
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                {step > 2 ? '✓' : '2'}
              </div>
              <span className="text-sm font-medium">Scale</span>
            </div>
            <div className="flex-1 h-px bg-gray-200" />
            <div className={`flex items-center gap-2 ${step >= 3 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>
                3
              </div>
              <span className="text-sm font-medium">Demographics</span>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Project Name *
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="UPDRS Part II Ukrainian Validation"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Language *
                </label>
                <select
                  value={formData.targetLanguage}
                  onChange={(e) => {
                    const lang = languages.find(l => l.code === e.target.value)
                    setFormData(prev => ({
                      ...prev,
                      targetLanguage: e.target.value,
                      targetLanguageLabel: lang?.label || '',
                    }))
                  }}
                  className="w-full h-10 rounded-md border border-gray-300 px-3"
                >
                  <option value="">Select a language</option>
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label} ({lang.code})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expected # of Participants <span className="text-gray-400 text-xs font-normal">(optional)</span>
                </label>
                <Input
                  type="number"
                  min={1}
                  value={formData.expectedNumberOfParticipants ?? ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, expectedNumberOfParticipants: e.target.value ? parseInt(e.target.value, 10) : undefined }))}
                  placeholder="e.g. 20"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Completion Date <span className="text-gray-400 text-xs font-normal">(optional)</span>
                </label>
                <Input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, targetDate: e.target.value }))}
                />
              </div>
            </div>
          )}
          
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Upload ePRO Scale Definition (JSON)</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadSample}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Sample
                  </Button>
                </div>
                <FileDropzone
                  accept=".json"
                  maxSize={5 * 1024 * 1024}
                  onFile={handleFileUpload}
                  onError={(msg) => {
                    setScaleError(msg)
                    toast.error(msg)
                  }}
                />
                <button
                  onClick={() => setStep(3)}
                  className="mt-4 text-sm text-blue-600 hover:underline"
                >
                  Skip for now - upload later
                </button>
              </div>
              
              {scaleError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-800 font-medium mb-2">Validation Errors:</p>
                  <pre className="text-xs text-red-700 whitespace-pre-wrap">{scaleError}</pre>
                </div>
              )}
              
              {formData.scale && !scaleError && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-md">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-green-900">{formData.scale.scaleName}</p>
                      <p className="text-sm text-green-700">
                        Language: {formData.scale.language} • {formData.scale.items.length} question{formData.scale.items.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <button
                      onClick={() => setFormData(prev => ({ ...prev, scale: null }))}
                      className="text-red-600 hover:text-red-800"
                    >
                      ✕ Remove
                    </button>
                  </div>
                  
                  {formData.scale.items.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <p className="text-xs font-medium text-green-800 mb-2">Preview (first 3 questions):</p>
                      <div className="space-y-2">
                        {formData.scale.items.slice(0, 3).map((item, index) => (
                          <div key={item.itemId} className="text-sm text-green-700">
                            <span className="font-medium">{item.itemId}:</span> {item.itemText}
                            {item.concept && (
                              <span className="text-xs text-green-600 ml-2">[{item.concept}]</span>
                            )}
                          </div>
                        ))}
                        {formData.scale.items.length > 3 && (
                          <p className="text-xs text-green-600 italic">
                            ... and {formData.scale.items.length - 3} more question{formData.scale.items.length - 3 !== 1 ? 's' : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Participant Demographics Configuration</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Use the form builder below to create custom demographic fields for participants. 
                  Add questions like age, sex, education level, and any other relevant information.
                </p>
                <DemographicsBuilder
                  value={formData.customDemographicFields || []}
                  onChange={handleDemographicsChange}
                  height="500px"
                />
                {formData.customDemographicFields && formData.customDemographicFields.length > 0 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                    <p className="text-sm text-green-800">
                      <strong>{formData.customDemographicFields.length}</strong> demographic field(s) configured
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={step === 1 ? () => navigate('/projects') : handleBack}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              {step === 1 ? 'Cancel' : 'Back'}
            </Button>
            {step < 3 ? (
              <Button onClick={handleNext}>
                Next: {step === 1 ? 'Upload Scale' : 'Configure Demographics'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleCreate}>
                Create Cognitive Debrief
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
