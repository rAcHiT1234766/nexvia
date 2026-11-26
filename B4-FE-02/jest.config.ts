import type { Config } from 'jest';

const config: Config = {
  // Domain tests run without a DOM, which also keeps browser APIs out of the domain layer.
  // Store and component tests opt into jsdom with a `@jest-environment jsdom` docblock.
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  transform: {
    '^.+\\.(t|j)sx?$': ['@swc/jest', { jsc: { transform: { react: { runtime: 'automatic' } } } }],
  },
  // nanoid and jsondiffpatch only ship ES modules, so they go through the transform like our code.
  transformIgnorePatterns: ['/node_modules/(?!(nanoid|jsondiffpatch)/)'],
  collectCoverageFrom: ['src/domain/**/*.ts', '!src/**/*.test.ts', '!src/domain/testing/**'],
};

export default config;
