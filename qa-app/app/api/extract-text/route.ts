import { NextRequest, NextResponse } from 'next/server'
import pdfParse from 'pdf-parse'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const documentFile = formData.get('document') as File

    if (!documentFile) {
      return NextResponse.json(
        { success: false, error: 'No document file provided' },
        { status: 400 }
      )
    }

    const arrayBuffer = await documentFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    
    let text = ''

    try {
      // Handle different file types
      switch (documentFile.type) {
        case 'application/pdf':
          const pdfData = await pdfParse(buffer)
          text = pdfData.text
          break
        
        case 'text/plain':
          text = buffer.toString('utf8')
          break
        
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
          // For Word documents, you would need additional libraries
          // For now, we'll return a placeholder
          text = '[Word document content would be extracted here]'
          break
        
        default:
          return NextResponse.json(
            { success: false, error: 'Unsupported file type' },
            { status: 400 }
          )
      }
      
      return NextResponse.json({ 
        success: true, 
        text: text 
      })
    } catch (parseError) {
      console.error('Document parse error:', parseError)
      return NextResponse.json(
        { success: false, error: 'Failed to parse document' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('Error extracting text from document:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}