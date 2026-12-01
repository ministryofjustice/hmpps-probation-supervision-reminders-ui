import MasApiClient from '../data/masApiClient'

export default class CaseAccessService {
  constructor(private readonly masApiClient: MasApiClient) {}

  // Returns the CRNs the user is excluded or restricted from viewing (limited access offender).
  async getLimitedAccessCrns(username: string, crns: string[]): Promise<Set<string>> {
    const unique = [...new Set(crns.filter(Boolean))]
    if (unique.length === 0) return new Set()
    const { access } = await this.masApiClient.checkUserAccess(username, unique)
    return new Set(access.filter(c => c.userExcluded || c.userRestricted).map(c => c.crn))
  }
}
