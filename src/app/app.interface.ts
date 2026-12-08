export type Page = 'all' | 'reserved' | 'borrowed' | 'locations'| 'book-wish' | 'purchased'

export interface PageDefinition {
  id: Page
  label: string
  description: string
}
