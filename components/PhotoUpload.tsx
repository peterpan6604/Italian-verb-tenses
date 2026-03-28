'use client'

import { useCallback, useState } from 'react'

interface PhotoUploadProps {
  onAnalyse: (files: File[]) => void
}

const MAX_FILES = 5
const MAX_SIZE_MB = 5
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export default function PhotoUpload({ onAnalyse }: PhotoUploadProps) {
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const validateAndAddFiles = useCallback(
    (newFiles: FileList | File[]) => {
      const fileArray = Array.from(newFiles)
      const validationErrors: string[] = []
      const validFiles: File[] = []

      for (const file of fileArray) {
        if (!ACCEPTED_TYPES.includes(file.type)) {
          validationErrors.push(`${file.name}: Only JPEG, PNG, and WebP images are supported.`)
          continue
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          validationErrors.push(`${file.name}: File size exceeds ${MAX_SIZE_MB}MB limit.`)
          continue
        }
        validFiles.push(file)
      }

      const combined = [...files, ...validFiles]
      if (combined.length > MAX_FILES) {
        validationErrors.push(`Maximum ${MAX_FILES} photos allowed. Only the first ${MAX_FILES} will be used.`)
        combined.splice(MAX_FILES)
      }

      setErrors(validationErrors)

      if (combined.length > files.length) {
        // Generate previews for new files
        const newPreviews = [...previews]
        const startIndex = files.length
        const addedFiles = combined.slice(startIndex)

        Promise.all(
          addedFiles.map(
            (f) =>
              new Promise<string>((resolve) => {
                const reader = new FileReader()
                reader.onload = (e) => resolve(e.target?.result as string)
                reader.readAsDataURL(f)
              })
          )
        ).then((results) => {
          setPreviews([...newPreviews, ...results])
        })

        setFiles(combined)
      }
    },
    [files, previews]
  )

  const removeFile = useCallback(
    (index: number) => {
      setFiles((prev) => prev.filter((_, i) => i !== index))
      setPreviews((prev) => {
        const next = prev.filter((_, i) => i !== index)
        return next
      })
      setErrors([])
    },
    []
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setDragOver(false)
      validateAndAddFiles(e.dataTransfer.files)
    },
    [validateAndAddFiles]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(true)
  }, [])

  const handleDragLeave = useCallback(() => {
    setDragOver(false)
  }, [])

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        validateAndAddFiles(e.target.files)
      }
    },
    [validateAndAddFiles]
  )

  const handleAnalyse = () => {
    if (files.length > 0) {
      onAnalyse(files)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">
          Upload your item photos
        </h2>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Add 1–5 photos of your item. Our AI will analyse them and generate a complete Vinted listing draft for you.
        </p>
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200 cursor-pointer
          ${dragOver
            ? 'border-teal-500 bg-teal-50'
            : files.length >= MAX_FILES
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
            : 'border-gray-200 hover:border-teal-400 hover:bg-teal-50/30 bg-white'
          }`}
        onClick={() => {
          if (files.length < MAX_FILES) {
            document.getElementById('file-input')?.click()
          }
        }}
      >
        <input
          id="file-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleFileInput}
          disabled={files.length >= MAX_FILES}
        />

        <div className="space-y-3">
          <div className="mx-auto w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center">
            <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          {files.length >= MAX_FILES ? (
            <div>
              <p className="text-sm font-medium text-gray-400">Maximum photos reached</p>
              <p className="text-xs text-gray-400">Remove a photo to add another</p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-gray-700">
                Drag & drop photos here, or <span className="text-teal-600">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP — max {MAX_SIZE_MB}MB each — up to {MAX_FILES} photos</p>
            </div>
          )}
        </div>
      </div>

      {/* Error messages */}
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-1">
          {errors.map((err, i) => (
            <p key={i} className="text-sm text-red-700">
              {err}
            </p>
          ))}
        </div>
      )}

      {/* Previews */}
      {previews.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-700">
              {files.length} photo{files.length !== 1 ? 's' : ''} selected
            </p>
            <p className="text-xs text-gray-400">{MAX_FILES - files.length} remaining</p>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {previews.map((src, i) => (
              <div key={i} className="relative group aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`Photo ${i + 1}`}
                  className="w-full h-full object-cover rounded-xl border border-gray-200"
                />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 bg-teal-600 text-white text-xs font-medium px-1.5 py-0.5 rounded-md">
                    Main
                  </span>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    removeFile(i)
                  }}
                  className="absolute top-1 right-1 w-6 h-6 bg-gray-900/70 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150"
                  aria-label={`Remove photo ${i + 1}`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleAnalyse}
        disabled={files.length === 0}
        className="w-full btn-primary flex items-center justify-center gap-2 text-base"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        Analyse Listing
        {files.length > 0 && (
          <span className="bg-teal-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {files.length}
          </span>
        )}
      </button>

      {/* Tips */}
      <div className="bg-teal-50 border border-teal-100 rounded-xl p-4">
        <p className="text-xs font-semibold text-teal-800 mb-2">Tips for better results</p>
        <ul className="text-xs text-teal-700 space-y-1">
          <li>• Include a front shot, back shot, and any labels/tags</li>
          <li>• Photograph in good natural lighting</li>
          <li>• Show any defects or wear clearly</li>
          <li>• Include size/brand labels if visible</li>
        </ul>
      </div>
    </div>
  )
}
