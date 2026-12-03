import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end do Sucuri.
 *
 * Sobe a API (Bun + SQLite) e o site (Vite) antes dos testes.
 * O seed é idempotente: pode rodar quantas vezes quiser.
 */
export default defineConfig({
	testDir: './tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
		locale: 'pt-BR',
		timezoneId: 'America/Porto_Velho',
		geolocation: { longitude: -63.9114, latitude: -8.7497 },
		permissions: ['geolocation'],
	},
	projects: [
		{
			name: 'e2e',
			testMatch: /.*\.spec\.ts/,
			use: { ...devices['Desktop Chrome'] },
		},
	],
	webServer: [
		{
			command: 'bun apps/api/src/banco/popular.ts && bun apps/api/src/index.ts',
			url: 'http://localhost:3333/api/saude',
			reuseExistingServer: !process.env.CI,
			timeout: 120_000,
		},
		{
			command: 'bun run --filter web dev -- --host 127.0.0.1 --port 5173',
			url: 'http://localhost:5173',
			reuseExistingServer: !process.env.CI,
			timeout: 120_000,
		},
	],
});
