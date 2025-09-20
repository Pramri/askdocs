'use client'

import { useRef } from 'react'
import { Upload, Loader2 } from 'lucide-react'

interface DocumentUploaderProps {
  onFileSelect: (file: File) => void
  isProcessing: boolean
  supportedTypes: string[]
}

const DocumentUploader = ({ onFileSelect, isProcessing, supportedTypes }: DocumentUploaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file && supportedTypes.includes(file.type)) {
      onFileSelect(file)
    } else {
      alert('Please upload a supported document type: PDF, TXT, or DOC/DOCX')
    }
  }

  return (
    <div className="border-2 border-dashed border-gray-300/60 rounded-2xl p-8 text-center transition-all hover:border-blue-400/50 hover:bg-blue-50/20 cursor-pointer">
      <input
        type="file"
        ref={fileInputRef}
        accept={supportedTypes.join(',')}
        onChange={handleFileChange}
        className="hidden"
        disabled={isProcessing}
      />
      <label 
        htmlFor="document-upload" 
        className={`cursor-pointer block ${isProcessing ? 'opacity-70' : ''}`}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
      >
        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mb-5 shadow-inner">
          {isProcessing ? (
            <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          ) : (
            <div className="relative">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
                <Upload className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-lg font-medium text-gray-800">
            {isProcessing ? 'Processing Document...' : 'Click to upload document'}
          </p>
          <p className="text-sm text-gray-500">PDF, DOC, DOCX, TXT files supported</p>
          {!isProcessing && (
            <p className="text-xs text-gray-400 mt-2">Max file size: 10MB</p>
          )}
        </div>
      </label>
    </div>
  )
}

export default DocumentUploader