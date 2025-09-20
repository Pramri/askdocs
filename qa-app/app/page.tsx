'use client'

import { useState } from 'react'
import Header from './components/header'
import DocumentUploader from './components/DocumentUploader'
import ChatInterface from './components/ChatInterface'

// Supported document types
const SUPPORTED_TYPES = [
  'application/pdf',
  'text/plain',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
]

interface ChatMessage {
  question: string
  answer: string
  timestamp: Date
}

export default function Home() {
  const [documentFile, setDocumentFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [extractedText, setExtractedText] = useState('')
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([])

  const handleFileUpload = async (file: File) => {
    if (!SUPPORTED_TYPES.includes(file.type)) {
      alert('Please upload a supported document type: PDF, TXT, or DOC/DOCX')
      return
    }

    setIsProcessing(true)
    
    const formData = new FormData()
    formData.append('document', file)
    
    try {
      const response = await fetch('/api/extract-text', {
        method: 'POST',
        body: formData,
      })
      
      const data = await response.json()
      
      if (data.success) {
        setDocumentFile(file)
        setExtractedText(data.text)
        setChatHistory([]) // Clear previous chat history when new document is uploaded
      } else {
        alert('Error extracting text from document: ' + data.error)
      }
    } catch (error) {
      alert('Error uploading document: ' + (error as Error).message)
    } finally {
      setIsProcessing(false)
    }
  }

  const removeDocument = () => {
    setDocumentFile(null)
    setExtractedText('')
    setChatHistory([])
  }

  const handleClearChat = () => {
    setChatHistory([])
  }

  const handleDownloadChat = () => {
    if (chatHistory.length === 0) {
      alert('No conversation history to download')
      return
    }

    const chatText = chatHistory.map(chat => 
      `Q: ${chat.question}\nA: ${chat.answer}\nTimestamp: ${chat.timestamp.toLocaleString()}\n\n`
    ).join('---\n\n')
    
    const blob = new Blob([chatText], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `dociq-chat-${new Date().toISOString().split('T')[0]}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const updateChatHistory = (newChat: ChatMessage) => {
    setChatHistory(prev => [...prev, newChat])
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'application/pdf':
        return '📄'
      case 'text/plain':
        return '📝'
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        return '📋'
      default:
        return '📁'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Header 
        documentFile={documentFile}
        onClearChat={handleClearChat}
        onDownloadChat={handleDownloadChat}
      />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <div className="mb-6">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center mx-auto shadow-lg mb-4">
              <span className="text-4xl">📚</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-4">
            AI Document Assistant
          </h1>
          <p className="text-lg text-gray-600 font-light max-w-2xl mx-auto leading-relaxed">
            Upload PDF, Word, or Text documents and get instant answers to your questions with AI-powered analysis
          </p>
        </section>

        {/* Upload Section */}
        <section className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/30 p-8 mb-8 transition-all duration-300 hover:shadow-md">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl">📤</span>
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-800">Upload Document</h2>
                <p className="text-sm text-gray-500 mt-1">Supported: PDF, DOC, DOCX, TXT</p>
              </div>
            </div>
            {documentFile && (
              <button 
                onClick={removeDocument}
                className="px-5 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-200 border border-red-200 text-sm font-medium flex items-center gap-2"
              >
                <span>🗑️</span>
                Remove
              </button>
            )}
          </div>
          
          <DocumentUploader 
            onFileSelect={handleFileUpload} 
            isProcessing={isProcessing}
            supportedTypes={SUPPORTED_TYPES}
          />
          
          {documentFile && (
            <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-lg">{getFileIcon(documentFile.type)}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-green-800 truncate">
                    {documentFile.name}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Ready for questions • {Math.round(documentFile.size / 1024)}KB
                  </p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-sm">✅</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Chat Interface */}
        {documentFile && extractedText && (
          <section className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/30 p-8">
            <ChatInterface 
              documentFile={documentFile}
              extractedText={extractedText}
              chatHistory={chatHistory}
              onUpdateChatHistory={updateChatHistory}
            />
          </section>
        )}

        {/* Features Section */}
        <section id="features" className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-8">Why Choose DocIQ?</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/50 rounded-xl p-6 border border-gray-200/30">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Instant Answers</h3>
              <p className="text-gray-600 text-sm">Get immediate responses to your document questions</p>
            </div>
            <div className="bg-white/50 rounded-xl p-6 border border-gray-200/30">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📁</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Multiple Formats</h3>
              <p className="text-gray-600 text-sm">Supports PDF, Word, Text documents and more</p>
            </div>
            <div className="bg-white/50 rounded-xl p-6 border border-gray-200/30">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">Secure & Private</h3>
              <p className="text-gray-600 text-sm">Your documents are processed securely</p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center mt-16 pt-8 border-t border-gray-200/30">
          <p className="text-sm text-gray-500">
            Powered by Next.js & AI Technology • 
            <span className="text-blue-600 ml-2">Understand your documents better</span>
          </p>
        </footer>
      </main>
    </div>
  )
}