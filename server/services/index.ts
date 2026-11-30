import { dataAccess } from '../data'
import AuditService from './auditService'
import CaseAccessService from './caseAccessService'
import ProbationComponentsService from './ProbationComponentsService'

export const services = () => {
  const { applicationInfo, hmppsAuditClient, probationFrontendComponentsApiClient, masApiClient } = dataAccess()

  return {
    applicationInfo,
    auditService: new AuditService(hmppsAuditClient),
    caseAccessService: new CaseAccessService(masApiClient),
    probationComponentsService: new ProbationComponentsService(probationFrontendComponentsApiClient),
  }
}

export type Services = ReturnType<typeof services>
