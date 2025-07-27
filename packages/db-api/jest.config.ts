import dotenv from 'dotenv';
import path from 'path';
import { JestConfigWithTsJest, pathsToModuleNameMapper } from 'ts-jest';
import { compilerOptions } from './tsconfig.json';

dotenv.config({ path: path.resolve(__dirname, '../../.env.jest') });

export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '/dist/'],
  globalSetup: './tests/setup.ts',
  globalTeardown: './tests/teardown.ts',
  testTimeout: 300000,
  modulePaths: [compilerOptions.baseUrl],
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, {
    prefix: '<rootDir>/',
  }),
  // collectCoverage: true,
} as JestConfigWithTsJest;
