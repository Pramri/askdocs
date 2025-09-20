'use client'

import Link from 'next/link'
import { FileText, Download, Trash2 } from 'lucide-react'

interface HeaderProps {
  documentFile: File | null;
  onClearChat: () => void;
  onDownloadChat?: () => void;
}

const Header = ({ documentFile, onClearChat, onDownloadChat }: HeaderProps) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200/30 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo - Clickable to root */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                DocIQ
              </h1>
              <p className="text-xs text-gray-500">AI Document Assistant</p>
            </div>
          </Link>

          {/* Action buttons when document is loaded */}
          {documentFile && (
            <div className="flex items-center gap-2">
              <button
                onClick={onClearChat}
                className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:text-red-800 bg-red-50 rounded-lg transition-colors"
                title="Clear conversation"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Clear</span>
              </button>
              
              {onDownloadChat && (
                <button
                  onClick={onDownloadChat}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:text-blue-800 bg-blue-50 rounded-lg transition-colors"
                  title="Download conversation"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Save</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header