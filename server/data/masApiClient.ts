import { RestClient, asSystem, AuthenticationClient } from '@ministryofjustice/hmpps-rest-client'
import config from '../config'
import logger from '../../logger'
import { UserAccess } from '../@types/caseAccess'

export default class MasApiClient extends RestClient {
  constructor(authenticationClient: AuthenticationClient) {
    super('Manage a Supervision API', config.apis.masApi, logger, authenticationClient)
  }

  checkUserAccess(username: string, crns: string[]): Promise<UserAccess> {
    return this.post<UserAccess>({ path: `/user/${username}/access`, data: crns }, asSystem(username))
  }
}
