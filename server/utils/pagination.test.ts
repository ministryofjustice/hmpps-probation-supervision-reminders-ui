import getPagination from './pagination'

describe('getPagination', () => {
  it('slices the first page and builds links that keep filters', () => {
    const p = getPagination(25, undefined, { keywords: 'abc', status: ['delivered', 'failed'] }, 10)
    expect(p).toMatchObject({ page: 1, pages: 3, from: 1, to: 10, total: 25 })
    expect(p.previous).toBeUndefined()
    expect(p.next?.href).toBe('?keywords=abc&status=delivered&status=failed&page=2')
  })

  it('returns a short last page', () => {
    expect(getPagination(25, '3', {}, 10)).toMatchObject({ page: 3, from: 21, to: 25 })
  })

  test.each([['0'], ['-4'], ['abc'], ['99']])('clamps invalid page %s', param => {
    const p = getPagination(25, param, {}, 10)
    expect(p.page).toBeGreaterThanOrEqual(1)
    expect(p.page).toBeLessThanOrEqual(3)
  })

  it('handles no results', () => {
    expect(getPagination(0, undefined, {}, 10)).toMatchObject({ pages: 1, from: 0, to: 0 })
  })
})
