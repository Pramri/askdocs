export interface PdfData {
  text: string
  metadata: {
    pdf: {
      info: {
        PDFFormatVersion: string
        IsAcroFormPresent: boolean
        IsXFAPresent: boolean
        Title: string
        Author: string
        Creator: string
        Producer: string
        CreationDate: string
        ModDate: string
      }
      metadata: any
      totalPages: number
    }
  }
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
}