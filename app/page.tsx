'use client'

import { useState } from 'react'
import { ListingDraft, AppState } from '@/lib/types'
import PhotoUpload from '@/components/PhotoUpload'
import AnalysisProgress from '@/components/AnalysisProgress'
import DraftReview from '@/components/DraftReview'
import CopyExport from '@/components/CopyExport'

export default function Home() {
  const [appState, setAppState] = useState<AppState>('upload')
  const [draft, setDraft] = useState<ListingDraft | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyse = async (files: File[]) => {
    setError(null)
    setAppState('analyzing')

    try {
      // Convert files to base64
      const images = await Promise.all(
        files.map(
          (file) =>
            new Promise<{ data: string; mediaType: string }>((resolve, reject) => {
              const reader = new FileReader()
              reader.onload = (e) => {
                const result = e.target?.result as string
                // Strip the data URL prefix (e.g. "data:image/jpeg;base64,")
                const base64 = result.split(',')[1]
                resolve({ data: base64, mediaType: file.type })
              }
              reader.onerror = reject
              reader.readAsDataURL(file)
            })
        )
      )

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed. Please try again.')
      }

      setDraft(data.draft)
      setAppState('review')
    } catch (err) {
      console.error('Analysis failed:', err)
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
      setAppState('upload')
    }
  }

  const handleReset = () => {
    setDraft(null)
    setError(null)
    setAppState('upload')
  }

  const handleUpdateDraft = (updated: ListingDraft) => {
    setDraft(updated)
  }

  return (
    <>
      {appState === 'upload' && (
        <div className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-red-800">Analysis failed</p>
                <p className="text-sm text-red-700 mt-0.5">{error}</p>
              </div>
            </div>
          )}
          <PhotoUpload onAnalyse={handleAnalyse} />
        </div>
      )}

      {appState === 'analyzing' && <AnalysisProgress />}

      {appState === 'review' && draft && (
        <div className="space-y-6">
          <DraftReview
            draft={draft}
            onUpdate={handleUpdateDraft}
            onReset={handleReset}
          />
          <CopyExport draft={draft} />
        </div>
      )}
    </>
  )
}
