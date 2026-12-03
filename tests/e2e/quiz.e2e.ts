import { expect, test } from '@playwright/test';
import { pageHelpers } from '../utils/helpers';

test.describe('Quiz', () => {
	test('lista os quizzes, sorteia um, conta as perguntas e responde de forma aleatória', async ({ page }) => {
		const { pickRadioOption } = pageHelpers(page);

		await page.goto('/');
		await expect(page.getByRole('heading', { name: 'Quizzes disponíveis' })).toBeVisible();

		// A região só existe depois que a API responde e o "Carregando" some.
		const regiao = page.getByRole('region', { name: 'Quizzes disponíveis' });
		await expect(regiao).toBeVisible();
		const quizzes = regiao.locator('article');

		// O seed do projeto tem 4 temas; o teste lista o que estiver na tela.
		const total = await quizzes.count();
		expect(total, 'deve existir ao menos um quiz disponível').toBeGreaterThan(0);
		console.log(`[quiz] ${total} quiz(es) listado(s) na página inicial`);

		const indice = Math.floor(Math.random() * total);
		const quizEscolhido = quizzes.nth(indice);
		const nomeEsperado = (await quizEscolhido.locator('h3').innerText()).trim();

		await quizEscolhido.getByRole('link', { name: /Iniciar quiz/ }).click();
		await expect(page).toHaveURL(/\/quiz\/\d+$/);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(nomeEsperado);

		const perguntas = page.locator('fieldset.app-quiz-pergunta');
		await expect(perguntas.first()).toBeVisible();

		const quantidade = await perguntas.count();
		expect(quantidade, 'o quiz sorteado deve ter perguntas').toBeGreaterThan(0);
		console.log(`[quiz] "${nomeEsperado}" tem ${quantidade} pergunta(s)`);

		for (let i = 0; i < quantidade; i++) {
			const nomeDoGrupo = await perguntas
				.nth(i)
				.locator('input[type="radio"]')
				.first()
				.getAttribute('name');

			expect(nomeDoGrupo).toBeTruthy();
			await pickRadioOption(nomeDoGrupo as string);
		}

		await expect(page.getByRole('status').filter({ hasText: 'respondida(s)' })).toHaveText(
			`${quantidade} de ${quantidade} pergunta(s) respondida(s).`,
		);

		await page.getByRole('button', { name: 'Finalizar quiz' }).click();

		const resultado = page.getByText(/Você acertou \d+ de \d+ pergunta\(s\)\./);
		await expect(resultado).toBeVisible();

		const textoResultado = (await resultado.innerText()).trim();
		const [, acertos, totalCorrigido] = textoResultado.match(/Você acertou (\d+) de (\d+)/) as RegExpMatchArray;
		console.log(`[quiz] resultado: ${acertos} de ${totalCorrigido}`);

		expect(Number(totalCorrigido)).toBe(quantidade);
		expect(Number(acertos)).toBeGreaterThanOrEqual(0);
		expect(Number(acertos)).toBeLessThanOrEqual(quantidade);
	});
});
