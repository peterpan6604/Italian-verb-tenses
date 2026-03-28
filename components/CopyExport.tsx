'use client'

import { useState } from 'react'
import { ListingDraft } from '@/lib/types'

interface CopyExportProps {
  draft: ListingDraft
}

type CopiedState = 'title' | 'description' | 'vinted' | null

function formatFullDescription(draft: ListingDraft): string {
  return `${draft.title}

Condition: ${draft.condition}
Brand: ${draft.brand}
Size: ${draft.size}
Colour: ${draft.color}
Category: ${draft.category}

${draft.description}

Price: £${draft.priceMin}–£${draft.priceMax}`
}

function formatForVinted(draft: ListingDraft): string {
  const lines: string[] = []

  lines.push(draft.description)

  lines.push('')
  lines.push('---')
  lines.push(`Brand: ${draft.brand}`)
  lines.push(`Size: ${draft.size}`)
  lines.push(`Colour: ${draft.color}`)
  lines.push(`Condition: ${draft.condition}`)

  return lines.join('\n')
}

export default function CopyExport({ draft }: CopyExportProps) {
  const [copied, setCopied] = useState<CopiedState>(null)

  const copyToClipboard = async (text: string, type: CopiedState) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(type)
      setTimeout(() => setCopied(null), 2500)
    } catch {
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = text
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(type)
      setTimeout(() => setCopied(null), 2500)
    }
  }

  return (
    <div className="space-y-4">
      {/* Copy buttons */}
      <div className="card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">Copy to Vinted</h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Copy Title */}
          <button
            onClick={() => copyToClipboard(draft.title, 'title')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 border
              ${copied === 'title'
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-white border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-teal-50'
              }`}
          >
            {copied === 'title' ? (
              <>
                <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy Title
              </>
            )}
          </button>

          {/* Copy Full Description */}
          <button
            onClick={() => copyToClipboard(formatFullDescription(draft), 'description')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 border
              ${copied === 'description'
                ? 'bg-teal-50 border-teal-300 text-teal-700'
                : 'bg-white border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-teal-50'
              }`}
          >
            {copied === 'description' ? (
              <>
                <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Copy Full Listing
              </>
            )}
          </button>

          {/* Copy for Vinted */}
          <button
            onClick={() => copyToClipboard(formatForVinted(draft), 'vinted')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-200 border
              ${copied === 'vinted'
                ? 'bg-teal-600 border-teal-600 text-white'
                : 'bg-teal-600 border-teal-600 text-white hover:bg-teal-700 hover:border-teal-700'
              }`}
          >
            {copied === 'vinted' ? (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy for Vinted
              </>
            )}
          </button>
        </div>

        {/* Preview of what gets copied */}
        <details className="group">
          <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600 transition-colors list-none flex items-center gap-1">
            <svg className="w-3.5 h-3.5 group-open:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Preview full listing text
          </summary>
          <div className="mt-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <pre className="text-xs text-gray-600 whitespace-pre-wrap leading-relaxed scrollbar-thin overflow-auto max-h-60">
              {formatFullDescription(draft)}
            </pre>
          </div>
        </details>
      </div>

      {/* Reminder box */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p className="text-sm font-semibold text-amber-800">Remember to publish manually on Vinted</p>
          <p className="text-sm text-amber-700 mt-0.5">
            This tool only helps you prepare your listing. You&apos;ll need to open Vinted, upload your photos, and paste the copied content to create your listing.
          </p>
        </div>
      </div>
    </div>
  )
}
