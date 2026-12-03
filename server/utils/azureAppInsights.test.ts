import { initialiseTelemetry, flushTelemetry, telemetry } from '@ministryofjustice/hmpps-azure-telemetry'

jest.mock('@ministryofjustice/hmpps-azure-telemetry', () => ({
  initialiseTelemetry: jest.fn(),
  flushTelemetry: jest.fn(),
  telemetry: {
    processors: {
      filterSpanWherePath: jest.fn(),
      enrichSpanNameWithHttpRoute: jest.fn(),
    },
  },
}))
jest.mock('../applicationInfo', () => ({
  __esModule: true,
  default: jest.fn().mockReturnValue({ applicationName: 'test-app' }),
}))

const builder = { addFilter: jest.fn(), addModifier: jest.fn(), startRecording: jest.fn() }

describe('azureAppInsights', () => {
  let processOn: jest.SpyInstance
  let processExit: jest.SpyInstance

  const loadModule = () => {
    jest.isolateModules(() => {
      // eslint-disable-next-line global-require, @typescript-eslint/no-require-imports
      require('./azureAppInsights')
    })
  }

  const signalHandler = (signal: string) => processOn.mock.calls.find(([name]) => name === signal)[1]

  beforeEach(() => {
    jest.clearAllMocks()
    builder.addFilter.mockReturnValue(builder)
    builder.addModifier.mockReturnValue(builder)
    ;(initialiseTelemetry as jest.Mock).mockReturnValue(builder)
    ;(telemetry.processors.filterSpanWherePath as jest.Mock).mockReturnValue('filter')
    ;(telemetry.processors.enrichSpanNameWithHttpRoute as jest.Mock).mockReturnValue('modifier')
    processOn = jest.spyOn(process, 'on').mockImplementation(() => process)
    processExit = jest.spyOn(process, 'exit').mockImplementation((() => undefined) as () => never)
  })

  afterEach(() => {
    processOn.mockRestore()
    processExit.mockRestore()
  })

  it('initialises telemetry, registers filter and modifier, and starts recording', () => {
    loadModule()

    expect(initialiseTelemetry).toHaveBeenCalledWith(expect.objectContaining({ serviceName: 'test-app' }))
    expect(telemetry.processors.filterSpanWherePath).toHaveBeenCalledWith([
      '/ping',
      '/metrics',
      '/health',
      '/info',
      '/assets/*',
      '/favicon.ico',
    ])
    expect(builder.addFilter).toHaveBeenCalledWith('filter')
    expect(builder.addModifier).toHaveBeenCalledWith('modifier')
    expect(builder.startRecording).toHaveBeenCalledTimes(1)
  })

  it.each(['SIGTERM', 'SIGINT'])('flushes telemetry before exiting on %s', async signal => {
    const order: string[] = []
    ;(flushTelemetry as jest.Mock).mockImplementation(async () => {
      order.push('flush')
    })
    processExit.mockImplementation((() => {
      order.push('exit')
    }) as () => never)

    loadModule()
    await signalHandler(signal)()

    expect(order).toEqual(['flush', 'exit'])
    expect(processExit).toHaveBeenCalledWith(0)
  })
})
