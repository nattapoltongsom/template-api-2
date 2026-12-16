import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', {
      tsconfig: {
        allowJs: true,
        types: ['jest', 'node'],
      },
    }],
  },
  transformIgnorePatterns: ['/node_modules/(?!(light-my-request/node_modules/cookie|cookie)/)'],
  setupFilesAfterEnv: ['./jest.setup.ts'],
  testMatch: [
    '**/__test__/**/*.(spec|test).[tj]s?(x)',
    '**/?(*.)+(spec|test).[tj]s?(x)'
  ],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/src/api/*'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'json-summary'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/api/**', //ingore folder api
    '!src/cmd/**', //ingore folder cmd
    '!src/config/**', //ingore folder config
    '!src/types/**', //ignore type declarations
  ],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 65,
      functions: 80,
      lines: 80,
    },
  },
};

export default config;
