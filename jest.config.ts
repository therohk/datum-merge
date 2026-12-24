import type { Config } from '@jest/types';

export default {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: [
        '<rootDir>/__tests__/**/*.test.ts',
    ],
    collectCoverage: true,
    coverageDirectory: 'coverage/',
    coverageReporters: ['text'],
    collectCoverageFrom: ['src/**/*.ts'],
    coveragePathIgnorePatterns: [
        '/node_modules',
        '/dist',
        '/src/index.ts',
    ],
    moduleNameMapper: {
        "^(\\.{1,2}/.*)\\.js$": "$1",
    },
} as Config.InitialOptions;
