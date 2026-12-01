import nock from 'nock'
import config from '../config'
import MasApiClient from './masApiClient'

describe('MasApiClient', () => {
  const getToken = jest.fn()
  const masApiClient = new MasApiClient({ getToken })

  beforeEach(() => {
    getToken.mockResolvedValue('system-token')
  })

  afterEach(() => {
    nock.cleanAll()
    jest.resetAllMocks()
  })

  it('posts the CRNs to the user access endpoint with a system token for the user', async () => {
    const response = { access: [{ crn: 'A000001', userExcluded: true }] }
    nock(config.apis.masApi.url, { reqheaders: { authorization: 'Bearer system-token' } })
      .post('/user/USER1/access', ['A000001', 'A000002'])
      .reply(200, response)

    const result = await masApiClient.checkUserAccess('USER1', ['A000001', 'A000002'])

    expect(result).toEqual(response)
    expect(getToken).toHaveBeenCalledWith('USER1')
  })

  it('rejects when the API returns an error', async () => {
    nock(config.apis.masApi.url).post('/user/USER1/access').reply(403, { message: 'Forbidden' })

    await expect(masApiClient.checkUserAccess('USER1', ['A000001'])).rejects.toMatchObject({ responseStatus: 403 })
  })
})
