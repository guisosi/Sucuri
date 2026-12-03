import { expect, test } from '@playwright/test';
import { fakerPT_BR as FAKER_PTBR } from '@faker-js/faker';

test.describe('Perguntas', () => {
	test('cadastra uma pergunta aleatória, filtra por tema e exclui', async ({ page }) => {
		await page.goto('/perguntas');

		const botaoNova = page.getByRole('button', { name: 'Nova pergunta' });
		await expect(botaoNova).toBeEnabled();
		await botaoNova.click();

		const modal = page.getByRole('dialog');
		await expect(modal).toBeVisible();
		await expect(modal.getByText('Nova pergunta', { exact: true })).toBeVisible();

		// Tema: sorteia uma opção real do select.
		const selectTema = modal.getByLabel('Tema');
		const opcoesTema = await selectTema
			.locator('option')
			.evaluateAll((opcoes) =>
				opcoes
					.map((opcao) => ({ valor: opcao.value, texto: opcao.textContent?.trim() ?? '' }))
					.filter((opcao) => opcao.valor !== ''),
			);
		expect(opcoesTema.length, 'deve haver ao menos um tema cadastrado').toBeGreaterThan(0);

		const temaEscolhido = opcoesTema[Math.floor(Math.random() * opcoesTema.length)];
		await selectTema.selectOption(temaEscolhido.valor);

		// Textos aleatórios e únicos para localizar a pergunta depois.
		const sufixo = FAKER_PTBR.string.alphanumeric(6);
		const enunciado = `${FAKER_PTBR.lorem.sentence()} ${sufixo}`;
		const alternativas = [
			`${FAKER_PTBR.lorem.words(3)} ${FAKER_PTBR.string.alphanumeric(4)}`,
			`${FAKER_PTBR.lorem.words(3)} ${FAKER_PTBR.string.alphanumeric(4)}`,
			`${FAKER_PTBR.lorem.words(3)} ${FAKER_PTBR.string.alphanumeric(4)}`,
		];
		const correta = Math.floor(Math.random() * 3) + 1;

		await modal.getByLabel('Enunciado').fill(enunciado);
		for (let i = 0; i < alternativas.length; i++) {
			await modal.getByLabel(`Alternativa ${i + 1}`).fill(alternativas[i]);
		}
		await modal.getByLabel('Alternativa correta').selectOption(String(correta));

		await modal.getByRole('button', { name: 'Salvar' }).click();
		await expect(modal).toBeHidden();

		const perguntaNaLista = page.locator('article').filter({ hasText: enunciado });
		await expect(perguntaNaLista).toBeVisible();
		await expect(perguntaNaLista.getByRole('heading', { name: enunciado })).toBeVisible();
		await expect(perguntaNaLista.getByText('— Correta')).toBeVisible();
		await expect(perguntaNaLista).toContainText(temaEscolhido.texto);

		// Filtro por tema: a pergunta recém-criada continua visível.
		await page.getByLabel('Filtrar por tema').selectOption(temaEscolhido.valor);
		await expect(perguntaNaLista).toBeVisible();
		await page.getByLabel('Filtrar por tema').selectOption('');

		// Persistência real após recarregar.
		await page.reload();
		await expect(perguntaNaLista).toBeVisible();

		// "Tentar achar ela depois de cadastrar pra excluir": localiza e remove.
		page.once('dialog', (dialogo) => dialogo.accept());
		await perguntaNaLista.getByRole('button', { name: 'Remover' }).click();
		await expect(page.locator('article').filter({ hasText: enunciado })).toHaveCount(0);
	});
});
