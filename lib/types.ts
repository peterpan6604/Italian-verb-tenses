export interface ListingDraft {
  title: string
  description: string
  category: string
  subcategory: string
  brand: string
  color: string
  size: string
  condition: 'New with tags' | 'New without tags' | 'Very good' | 'Good' | 'Satisfactory'
  priceMin: number
  priceMax: number
  currency: string
  confidence: {
    title: number
    category: number
    size: number
    condition: number
    brand: number
    price: number
  }
  missingFields: string[]
  notes: string
}

export type AppState = 'upload' | 'analyzing' | 'review' | 'copied'
