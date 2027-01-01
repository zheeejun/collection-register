import { addLoanDays, ebookPlatformLabels } from '../library'
import type { Book, LibraryData, LibraryLocation, ReadingListItem } from '../library'

const bookFields = ['id', 'title', 'author', 'sn', 'locationId', 'status', 'reservedOn', 'borrowedOn', 'dueOn', 'notes'] as const
const placeFields = ['id', 'name', 'address', 'floor', 'shelf', 'notes'] as const

/** Validate external snapshots before displaying or uploading them. */
export function parseLibraryData(value: unknown): LibraryData {
  const fail = () => { throw new Error('館藏資料格式不正確，請選擇此網站匯出的 JSON 備份。') }
  if (!value || typeof value !== 'object') return fail()
  const source = value as Record<string, unknown>
  if (source.version !== 1 || !Array.isArray(source.books) || !Array.isArray(source.locations)) return fail()
  function rows<T>(items: unknown[], fields: readonly string[]): T[] {
    const ids = new Set<string>()
    return items.map(item => {
      if (!item || typeof item !== 'object') return fail()
      const row = item as Record<string, unknown>
      if (fields.some(field => typeof row[field] !== 'string') || !row.id || ids.has(row.id as string)) return fail()
      ids.add(row.id as string)
      return Object.fromEntries(fields.map(field => [field, row[field]])) as T
    })
  }
  const books = rows<Book>(source.books, bookFields).map((book, index): Book => {
    const original = source.books as Record<string, unknown>[]
    const hasReservation = original[index]!.hasReservation === undefined ? false : original[index]!.hasReservation
    const renewalCount = original[index]!.renewalCount === undefined ? 0 : original[index]!.renewalCount
    const { rating, review } = original[index]!
    if (typeof hasReservation !== 'boolean' || (renewalCount !== 0 && renewalCount !== 1)) return fail()
    if (rating !== undefined && (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5)) return fail()
    if (review !== undefined && (typeof review !== 'string' || review.length > 2000)) return fail()
    return { ...book, hasReservation, renewalCount, ...(rating === undefined ? {} : { rating: rating as 1 | 2 | 3 | 4 | 5 }), ...(review === undefined ? {} : { review: review as string }) }
  })
  const locations = rows<LibraryLocation>(source.locations, placeFields)
  const readingListSource = source.readingList
  if (readingListSource !== undefined && !Array.isArray(readingListSource)) return fail()
  const readingList = readingListSource === undefined ? undefined : rows<ReadingListItem>(
    readingListSource, ['id', 'kind', 'title', 'author', 'notes'],
  ).map((item, index): ReadingListItem => {
    const { format, ebookPlatform, purchasedOn, purchaseAmount, ownership } = readingListSource[index] as Record<string, unknown>
    if (ownership !== undefined && ownership !== 'library' && ownership !== 'purchased') return fail()
    if (!['wish', 'purchased'].includes(item.kind) || !item.title.trim()) return fail()
    if (format !== undefined && format !== 'ebook' && format !== 'print') return fail()
    if (ebookPlatform !== undefined && (format !== 'ebook' || typeof ebookPlatform !== 'string' || !Object.hasOwn(ebookPlatformLabels, ebookPlatform))) return fail()
    if (purchasedOn !== undefined && (item.kind !== 'purchased' || typeof purchasedOn !== 'string' || !addLoanDays(purchasedOn, 0))) return fail()
    if (purchaseAmount !== undefined && (item.kind !== 'purchased' || typeof purchaseAmount !== 'number' || !Number.isFinite(purchaseAmount) || purchaseAmount < 0)) return fail()
    return {
      ...item,
      ...(ownership === undefined ? {} : { ownership }),
      ...(format === undefined ? {} : { format }),
      ...(ebookPlatform === undefined ? {} : { ebookPlatform: ebookPlatform as ReadingListItem['ebookPlatform'] }),
      ...(purchasedOn === undefined ? {} : { purchasedOn }),
      ...(purchaseAmount === undefined ? {} : { purchaseAmount }),
    }
  })
  if (books.some(book => !['available', 'reserved', 'borrowed', 'returned'].includes(book.status)
    || (book.locationId && !locations.some(place => place.id === book.locationId)))) return fail()
  return { version: 1, books, locations, ...(readingList === undefined ? {} : { readingList }) }
}
