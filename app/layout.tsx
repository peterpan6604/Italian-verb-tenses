import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Vinted Listing Assistant',
  description: 'Upload photos of your items and get AI-generated Vinted listing drafts instantly. Save time when selling secondhand clothes.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-gray-50">
          <header className="border-b border-gray-100 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
            <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">Vinted Listing Assistant</h1>
                <p className="text-xs text-gray-500">AI-powered listing drafts from photos</p>
              </div>
            </div>
          </header>
          <main className="max-w-3xl mx-auto px-4 py-8">
            {children}
          </main>
          <footer className="border-t border-gray-100 mt-16">
            <div className="max-w-3xl mx-auto px-4 py-6 text-center text-sm text-gray-400">
              Not affiliated with Vinted. This tool helps you prepare listings — publishing is done manually on Vinted.
            </div>
          </footer>
        </div>
      </body>
    </html>
  )
}
