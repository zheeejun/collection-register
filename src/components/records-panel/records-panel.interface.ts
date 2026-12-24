import type { Book, LibraryLocation, ReadingListItem } from '../../library'
import type { Page } from '../../app/app.interface'

export interface RecordsPanelProps {
  page: Page
  listPage: Page
  filteredBooks: Book[]
  matchedReadingItems: ReadingListItem[]
  filteredLocations: LibraryLocation[]
  allBooks: Book[]
  allLocations: LibraryLocation[]
  total: number
  today: string
  query: string
  locationFilter: string
  borrowerFilter: string
  dueFilter: string
  loading?: boolean
  saving?: boolean
  sharing?: boolean
  fatalError?: string
}
