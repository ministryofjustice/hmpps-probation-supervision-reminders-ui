import { ParsedQs } from 'qs'
import config from '../config'

export interface PaginationItem {
  text: string
  href: string
  selected: boolean
}

export interface Pagination {
  page: number
  pages: number
  total: number
  from: number
  to: number
  items: PaginationItem[]
  previous?: { text: string; href: string }
  next?: { text: string; href: string }
}

export default function getPagination(
  total: number,
  pageParam: unknown,
  query: ParsedQs,
  pageSize = config.pageSize,
): Pagination {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const requested = parseInt(String(pageParam), 10)
  const page = Math.min(Math.max(Number.isNaN(requested) ? 1 : requested, 1), pages)

  const hrefFor = (n: number) => {
    const params = new URLSearchParams()
    Object.entries(query).forEach(([key, value]) => {
      if (key === 'page') return
      ;(Array.isArray(value) ? value : [value]).forEach(v => params.append(key, String(v)))
    })
    params.set('page', String(n))
    return `?${params.toString()}`
  }

  const items: PaginationItem[] = Array.from({ length: pages }, (_, i) => i + 1).map(n => ({
    text: String(n),
    href: hrefFor(n),
    selected: n === page,
  }))

  return {
    page,
    pages,
    total,
    from: total === 0 ? 0 : (page - 1) * pageSize + 1,
    to: Math.min(page * pageSize, total),
    items,
    previous: page > 1 ? { text: 'Previous', href: hrefFor(page - 1) } : undefined,
    next: page < pages ? { text: 'Next', href: hrefFor(page + 1) } : undefined,
  }
}
