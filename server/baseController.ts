import { Request, Response, NextFunction } from 'express'
import config from './config'
import applicationInfo from './applicationInfo'

const applicationInsightsRoleName = applicationInfo().applicationName

const baseController = () => {
  return (req: Request, res: Response, next: NextFunction): void => {
    res.locals.applicationInsightsConnectionString = config.appInsights.connectionString
    res.locals.applicationInsightsRoleName = applicationInsightsRoleName
    return next()
  }
}

export default baseController
