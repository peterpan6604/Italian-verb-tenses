import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const SYSTEM_PROMPT = `You are a Vinted listing assistant. Analyze the provided product photos and generate a structured listing draft.

Return ONLY valid JSON with this exact structure:
{
  "title": "string (keyword-rich, under 80 chars, e.g. 'Zara navy blue linen blazer size M')",
  "description": "string (multi-line, include: condition details, any visible defects or wear, measurements if inferable, fit notes, material if visible, washing care if labels visible)",
  "category": "string (e.g. 'Women > Tops & T-shirts', 'Men > Jeans', 'Kids > Shoes')",
  "subcategory": "string",
  "brand": "string (or 'Unknown' if not visible)",
  "color": "string (primary color)",
  "size": "string (e.g. 'S', 'M', 'L', '38', '10', or 'Unknown')",
  "condition": "one of: New with tags | New without tags | Very good | Good | Satisfactory",
  "priceMin": number (GBP, realistic Vinted price),
  "priceMax": number (GBP, realistic Vinted price),
  "currency": "GBP",
  "confidence": {
    "title": 0-1,
    "category": 0-1,
    "size": 0-1,
    "condition": 0-1,
    "brand": 0-1,
    "price": 0-1
  },
  "missingFields": ["array of field names where confidence < 0.5 or info not inferable"],
  "notes": "string (any important notes for the seller, e.g. 'Size label not visible - please check and update')"
}

Be accurate about condition - Vinted rules require honest condition disclosure. Flag any visible defects in the description. For price, suggest a realistic secondhand market price in GBP.`

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY is not configured' },
        { status: 500 }
      )
    }

    const body = await request.json()
    const { images } = body as { images: Array<{ data: string; mediaType: string }> }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'At least one image is required' },
        { status: 400 }
      )
    }

    if (images.length > 5) {
      return NextResponse.json(
        { error: 'Maximum 5 images allowed' },
        { status: 400 }
      )
    }

    const client = new Anthropic({ apiKey })

    const imageContent: Anthropic.ImageBlockParam[] = images.map((img) => ({
      type: 'image' as const,
      source: {
        type: 'base64' as const,
        media_type: img.mediaType as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp',
        data: img.data,
      },
    }))

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            ...imageContent,
            {
              type: 'text',
              text: 'Please analyse these product photos and generate a Vinted listing draft. Return only valid JSON as specified.',
            },
          ],
        },
      ],
    })

    const responseText = message.content[0].type === 'text' ? message.content[0].text : ''

    // Extract JSON from response - handle potential markdown code blocks
    let jsonText = responseText.trim()
    if (jsonText.startsWith('```')) {
      const match = jsonText.match(/```(?:json)?\n?([\s\S]*?)\n?```/)
      if (match) {
        jsonText = match[1]
      }
    }

    let draft
    try {
      draft = JSON.parse(jsonText)
    } catch {
      console.error('Failed to parse Claude response as JSON:', responseText)
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ draft })
  } catch (error) {
    console.error('Analysis error:', error)

    if (error instanceof Anthropic.APIError) {
      if (error.status === 401) {
        return NextResponse.json(
          { error: 'Invalid API key. Please check your ANTHROPIC_API_KEY.' },
          { status: 401 }
        )
      }
      if (error.status === 429) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again in a moment.' },
          { status: 429 }
        )
      }
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again.' },
      { status: 500 }
    )
  }
}
