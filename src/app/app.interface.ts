export type Page = 'all' | 'reserved' | 'borrowed' | 'available' | 'read' | 'locations'| 'book-wish' | 'purchased'

export interface PageDefinition {
  id: Page
  label: string
}
