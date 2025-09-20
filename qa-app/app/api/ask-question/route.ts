import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const { pdfText, question } = await request.json()

    if (!pdfText || !question) {
      return NextResponse.json(
        { success: false, error: 'PDF text and question are required' },
        { status: 400 }
      )
    }

    // For large PDFs, we need to chunk the text to fit within token limits
    const chunkSize = 12000 // Adjust based on the model's token limit
    const pdfChunk = pdfText.length > chunkSize 
      ? pdfText.substring(0, chunkSize) + "... [text truncated for length]"
      : pdfText

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: `You are a helpful assistant that answers questions based on the provided PDF content. 
          Here is the PDF text: ${pdfChunk}`
        },
        {
          role: "user",
          content: question
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
    })

    const answer = completion.choices[0]?.message?.content || "No answer provided"

    return NextResponse.json({ 
      success: true, 
      answer: answer 
    })
  } catch (error) {
    console.error('Error calling OpenAI API:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to get answer from AI' },
      { status: 500 }
    )
  }
}