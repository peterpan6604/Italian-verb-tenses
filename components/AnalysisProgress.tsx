'use client'

const steps = [
  'Reading photo details...',
  'Identifying brand and category...',
  'Assessing item condition...',
  'Estimating market price...',
  'Generating listing draft...',
]

export default function AnalysisProgress() {
  return (
    <div className="flex flex-col items-center justify-center py-20 space-y-8">
      {/* Animated icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-4 border-teal-100 flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border-4 border-transparent border-t-teal-600 animate-spin absolute inset-0" />
          <div className="w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5 text-teal-600 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Text */}
      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-gray-900">Analysing your photos</h2>
        <p className="text-gray-500 text-sm max-w-xs mx-auto">
          Our AI is examining your item and generating a complete listing draft. This usually takes 10–20 seconds.
        </p>
      </div>

      {/* Animated steps */}
      <div className="w-full max-w-xs space-y-2">
        {steps.map((step, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-4 py-2.5 bg-white rounded-xl border border-gray-100 shadow-sm"
            style={{
              animation: `fadeIn 0.4s ease-out ${i * 0.6}s both`,
            }}
          >
            <div
              className="w-5 h-5 rounded-full border-2 border-teal-300 flex items-center justify-center flex-shrink-0"
              style={{
                animation: `fillDot 0.3s ease-out ${i * 0.6 + 0.2}s both`,
              }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-teal-500" />
            </div>
            <span className="text-sm text-gray-600">{step}</span>
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fillDot {
          from { border-color: #d1d5db; }
          to { border-color: #5eead4; }
        }
      `}</style>
    </div>
  )
}
