import type { Book, LibraryLocation } from '../../library'

export interface BookFormProps {
  initial: Book
  books?: Book[]
  locations: LibraryLocation[]
  saving?: boolean
}
