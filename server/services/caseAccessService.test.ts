import CaseAccessService from './caseAccessService'
import MasApiClient from '../data/masApiClient'

describe('CaseAccessService', () => {
  const checkUserAccess = jest.fn()
  const service = new CaseAccessService({ checkUserAccess } as unknown as MasApiClient)

  afterEach(() => jest.resetAllMocks())

  it('returns excluded and restricted CRNs, sending de-duplicated CRNs', async () => {
    checkUserAccess.mockResolvedValue({
      access: [{ crn: 'A1' }, { crn: 'B2', userExcluded: true }, { crn: 'C3', userRestricted: true }],
    })
    const result = await service.getLimitedAccessCrns('user1', ['A1', 'B2', 'B2', 'C3', undefined])
    expect(checkUserAccess).toHaveBeenCalledWith('user1', ['A1', 'B2', 'C3'])
    expect([...result]).toEqual(['B2', 'C3'])
  })

  it('does not call the API when there are no CRNs', async () => {
    expect((await service.getLimitedAccessCrns('user1', [undefined, ''])).size).toBe(0)
    expect(checkUserAccess).not.toHaveBeenCalled()
  })
})
