export type BookStatus = 'available' | 'reserved' | 'borrowed' | 'returned'

export interface LibraryLocation {
  id: string
  name: string
  address: string
  floor: string
  shelf: string
  notes: string
}

export interface Book {
  id: string
  title: string
  author: string
  sn: string
  locationId: string
  status: BookStatus
  reservedOn: string
  borrowedOn: string
  dueOn: string
  hasReservation: boolean
  renewalCount: 0 | 1
  notes: string
  rating?: 1 | 2 | 3 | 4 | 5
  review?: string
}

export interface LibraryData {
  version: 1
  books: Book[]
  locations: LibraryLocation[]
  readingList?: ReadingListItem[]
}

export interface ReadingListItem {
  id: string
  kind: 'wish' | 'purchased'
  title: string
  author: string
  notes: string
  ownership?: 'library' | 'purchased'
  format?: 'ebook' | 'print'
  ebookPlatform?: 'hyread' | 'kobo' | 'readmoo' | 'pubu' | 'eslite' | 'bok'
  purchasedOn?: string
  purchaseAmount?: number
}
