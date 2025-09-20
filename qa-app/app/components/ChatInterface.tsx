'use client'

import { useState } from 'react'
import { Send, Loader2, History, X, Bot, User } from 'lucide-react'

interface ChatMessage {
  question: string
  answer: string
  timestamp: Date
}

interface ChatInterfaceProps {
  documentFile: File
  extractedText: string
  chatHistory: ChatMessage[]
  onUpdateChatHistory: (chat: ChatMessage) => void
}

const ChatInterface = ({ 
  documentFile, 
  extractedText, 
  chatHistory, 
  onUpdateChatHistory 
}: ChatInterfaceProps) => {
  const [question, setQuestion] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question) return

    setIsLoading(true)
    
    try {
      const response = await fetch('/api/ask-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pdfText: extractedText,
          question: question,
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        const newMessage: ChatMessage = {
          question,
          answer: data.answer,
          timestamp: new Date()
        }
        onUpdateChatHistory(newMessage)
        setQuestion('')
      } else {
        alert('Error getting answer: ' + data.error)
      }
    } catch (error) {
      alert('Error: ' + (error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  const clearHistory = () => {
    // This will be handled by the parent component via onUpdateChatHistory
    // We'll show a message that clearing is done from header
    alert('Use the "Clear" button in the header to remove conversation history')
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/30 p-6">
      {/* Header with History toggle */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">Chat with Document</h2>
            <p className="text-sm text-gray-500">Ask anything about your document</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {chatHistory.length > 0 && (
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 rounded-lg transition-colors"
            >
              <History className="w-4 h-4" />
              History ({chatHistory.length})
            </button>
          )}
        </div>
      </div>

      {/* History Panel */}
      {showHistory && chatHistory.length > 0 && (
        <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <History className="w-4 h-4" />
              Conversation History
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={clearHistory}
                className="text-xs text-red-600 hover:text-red-800 px-2 py-1 bg-red-50 rounded-md transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowHistory(false)}
                className="p-1 hover:bg-gray-200 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
            {chatHistory.map((chat, index) => (
              <div key={index} className="p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-start gap-2 mb-2">
                  <User className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                  <p className="text-sm text-gray-800">{chat.question}</p>
                </div>
                <div className="flex items-start gap-2">
                  <Bot className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                  <p className="text-sm text-gray-700">{chat.answer}</p>
                </div>
                <p className="text-xs text-gray-500 mt-2 text-right">
                  {chat.timestamp.toLocaleTimeString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chat Input */}
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask something about the document content..."
            className="flex-1 px-4 py-3 border border-gray-300/60 rounded-xl focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 bg-white/50 backdrop-blur-sm transition-all"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!question || isLoading}
            className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Processing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Ask</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Current Conversation */}
      {chatHistory.length > 0 && !showHistory && (
        <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
          {chatHistory.map((chat, index) => (
            <div key={index} className="space-y-3">
              {/* User Question */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-blue-600" />
                </div>
                <div className="bg-blue-50/60 rounded-2xl rounded-tl-none px-4 py-3 flex-1">
                  <p className="text-gray-800">{chat.question}</p>
                </div>
              </div>
              
              {/* AI Answer */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-green-600" />
                </div>
                <div className="bg-green-50/60 rounded-2xl rounded-tl-none px-4 py-3 flex-1">
                  <p className="text-gray-800">{chat.answer}</p>
                  <p className="text-xs text-gray-500 mt-2 text-right">
                    {chat.timestamp.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ChatInterface