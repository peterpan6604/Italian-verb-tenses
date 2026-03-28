'use client'

import { ListingDraft } from '@/lib/types'

interface DraftReviewProps {
  draft: ListingDraft
  onUpdate: (draft: ListingDraft) => void
  onReset: () => void
}

const CONDITIONS: ListingDraft['condition'][] = [
  'New with tags',
  'New without tags',
  'Very good',
  'Good',
  'Satisfactory',
]

function ConfidenceBadge({ value }: { value: number }) {
  if (value >= 0.7) return null
  return (
    <span className="badge-confidence-low ml-2">
      {value >= 0.5 ? 'Medium confidence' : 'Low confidence'}
    </span>
  )
}

export default function DraftReview({ draft, onUpdate, onReset }: DraftReviewProps) {
  const update = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => {
    onUpdate({ ...draft, [key]: value })
  }

  const titleLength = draft.title.length
  const descLength = draft.description.length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Review your listing</h2>
          <p className="text-sm text-gray-500 mt-1">
            Edit any details, then copy to Vinted below.
          </p>
        </div>
        <div className="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center">
          <svg className="w-5 h-5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
      </div>

      {/* Missing fields warning */}
      {draft.missingFields.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-amber-800">Some fields need attention</p>
            <p className="text-sm text-amber-700 mt-0.5">
              Please review and update:{' '}
              <span className="font-medium">{draft.missingFields.join(', ')}</span>
            </p>
          </div>
        </div>
      )}

      {/* Notes from analysis */}
      {draft.notes && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-sm font-semibold text-blue-800">Note from analysis</p>
            <p className="text-sm text-blue-700 mt-0.5">{draft.notes}</p>
          </div>
        </div>
      )}

      {/* Title */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-gray-700 flex items-center">
            Title
            <ConfidenceBadge value={draft.confidence.title} />
          </label>
          <span className={`text-xs font-medium ${titleLength > 80 ? 'text-red-500' : 'text-gray-400'}`}>
            {titleLength}/80
          </span>
        </div>
        <input
          type="text"
          value={draft.title}
          onChange={(e) => update('title', e.target.value)}
          className={`input-field text-sm ${titleLength > 80 ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Keyword-rich title, e.g. Zara navy linen blazer size M"
        />
        {titleLength > 80 && (
          <p className="text-xs text-red-500">Title is over 80 characters — consider shortening it.</p>
        )}
      </div>

      {/* Category */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center">
          <label className="text-sm font-semibold text-gray-700">Category</label>
          <ConfidenceBadge value={draft.confidence.category} />
        </div>
        <input
          type="text"
          value={draft.category}
          onChange={(e) => update('category', e.target.value)}
          className="input-field text-sm"
          placeholder="e.g. Women > Tops & T-shirts"
        />
        {draft.subcategory && (
          <input
            type="text"
            value={draft.subcategory}
            onChange={(e) => update('subcategory', e.target.value)}
            className="input-field text-sm"
            placeholder="Subcategory"
          />
        )}
      </div>

      {/* Details row */}
      <div className="card p-5 space-y-4">
        <p className="text-sm font-semibold text-gray-700">Item details</p>
        <div className="grid grid-cols-2 gap-3">
          {/* Brand */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 flex items-center">
              Brand
              <ConfidenceBadge value={draft.confidence.brand} />
            </label>
            <input
              type="text"
              value={draft.brand}
              onChange={(e) => update('brand', e.target.value)}
              className="input-field text-sm"
              placeholder="Brand name"
            />
          </div>

          {/* Color */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500">Colour</label>
            <input
              type="text"
              value={draft.color}
              onChange={(e) => update('color', e.target.value)}
              className="input-field text-sm"
              placeholder="Primary colour"
            />
          </div>

          {/* Size */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 flex items-center">
              Size
              <ConfidenceBadge value={draft.confidence.size} />
            </label>
            <input
              type="text"
              value={draft.size}
              onChange={(e) => update('size', e.target.value)}
              className="input-field text-sm"
              placeholder="S, M, L, 38, 10..."
            />
          </div>

          {/* Condition */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 flex items-center">
              Condition
              <ConfidenceBadge value={draft.confidence.condition} />
            </label>
            <select
              value={draft.condition}
              onChange={(e) => update('condition', e.target.value as ListingDraft['condition'])}
              className="input-field text-sm"
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center">
          <label className="text-sm font-semibold text-gray-700">Suggested price range</label>
          <ConfidenceBadge value={draft.confidence.price} />
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">£</span>
            <input
              type="number"
              value={draft.priceMin}
              onChange={(e) => update('priceMin', Number(e.target.value))}
              min={0}
              className="input-field text-sm pl-8"
              placeholder="Min"
            />
          </div>
          <span className="text-gray-400 font-medium">–</span>
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium">£</span>
            <input
              type="number"
              value={draft.priceMax}
              onChange={(e) => update('priceMax', Number(e.target.value))}
              min={0}
              className="input-field text-sm pl-8"
              placeholder="Max"
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">AI-suggested secondhand market price in GBP. Adjust based on your preference.</p>
      </div>

      {/* Description */}
      <div className="card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-gray-700">Description</label>
          <span className="text-xs text-gray-400">{descLength} chars</span>
        </div>
        <textarea
          value={draft.description}
          onChange={(e) => update('description', e.target.value)}
          rows={8}
          className="input-field text-sm resize-none scrollbar-thin leading-relaxed"
          placeholder="Detailed description of the item..."
        />
        <p className="text-xs text-gray-400">Include condition details, any defects, measurements, and care instructions.</p>
      </div>

      {/* Start over */}
      <div className="text-center pt-2">
        <button
          onClick={onReset}
          className="text-sm text-gray-400 hover:text-gray-600 underline underline-offset-2 transition-colors"
        >
          Start over with new photos
        </button>
      </div>
    </div>
  )
}
