import { Page } from '@playwright/test'
import tokenVerification from './mockApis/tokenVerification'
import probationFrontendComponentsApi from './mockApis/probationFrontendComponentsApi'
import mpop from './mockApis/mpop'
import notification from './mockApis/notification'
import hmppsAuth, { type UserToken } from './mockApis/hmppsAuth'
import { resetStubs } from './mockApis/wiremock'

export { resetStubs }

const DEFAULT_ROLES = ['ROLE_MANAGE_SUPERVISIONS']

export const attemptHmppsAuthLogin = async (page: Page) => {
  await page.goto('/')
  page.locator('h1', { hasText: 'Sign in' })
  const url = await hmppsAuth.getSignInUrl()
  await page.goto(url)
}

export const login = async (
  page: Page,
  { name, roles = DEFAULT_ROLES, active = true, authSource = 'nomis' }: UserToken & { active?: boolean } = {},
) => {
  await Promise.all([
    hmppsAuth.favicon(),
    hmppsAuth.stubSignInPage(),
    hmppsAuth.stubSignOutPage(),
    hmppsAuth.token({ name, roles, authSource }),
    tokenVerification.stubVerifyToken(active),
    mpop.stubUserAccess(),
    probationFrontendComponentsApi.stubComponents(),
    notification.getSmsNotifications(),
    notification.getNotification0001(),
    notification.getSmsNotificationsForA000001OlderThan0001(),
    notification.getTemplate0000(),
  ])
  await attemptHmppsAuthLogin(page)
}
