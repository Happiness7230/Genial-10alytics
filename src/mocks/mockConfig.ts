export type MockFailureMode = 'none' | 'offline' | '500' | '429' | '401-once';

export interface MockRuntimeConfig {
  latencyMs: number;
  failureMode: MockFailureMode;
  failNext401: boolean;
}

export const mockConfig: MockRuntimeConfig = {
  latencyMs: 120,
  failureMode: 'none',
  failNext401: false,
};

export function setMockLatency(ms: number): void {
  mockConfig.latencyMs = Math.max(0, Math.min(5000, ms));
}

export function setMockFailureMode(mode: MockFailureMode): void {
  mockConfig.failureMode = mode;
  mockConfig.failNext401 = mode === '401-once';
}
