import { useState, useRef } from 'react'
import { FileIcon } from 'lucide-react'
import { cn, formatBytes } from '@/lib/utils'

interface FileDropzoneProps {
  accept: string
  maxSize: number
  onFile: (file: File) => void
  onError?: (message: string) => void
  className?: string
}

export function FileDropzone({ 
  accept, 
  maxSize, 
  onFile, 
  onError,
  className 
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer?.files[0]
    if (!file) return
    
    if (file.size > maxSize) {
      onError?.(`File too large. Maximum size is ${formatBytes(maxSize)}`)
      return
    }
    
    onFile(file)
  }
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (file.size > maxSize) {
      onError?.(`File too large. Maximum size is ${formatBytes(maxSize)}`)
      return
    }
    
    onFile(file)
  }
  
  return (
    <div
      className={cn(
        "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer",
        "transition-colors",
        isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400",
        className
      )}
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleFileSelect}
      />
      <FileIcon className="mx-auto h-12 w-12 text-gray-400" />
      <p className="mt-2 text-sm text-gray-600">
        Drop file here or click to browse
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Accepted: {accept} (max {formatBytes(maxSize)})
      </p>
    </div>
  )
}
