import { expect, test } from '@playwright/test';
import { fakerPT_BR as FAKER_PTBR } from '@faker-js/faker';

test.describe('Temas', () => {
	test('cadastra um tema aleatório, encontra na lista e exclui', async ({ page }) => {
		// Guarda o nome para localizar o mesmo registro depois de cadastrar.
		const nomeTema = `${FAKER_PTBR.lorem.words(2)} ${FAKER_PTBR.string.alphanumeric(8)}`;

		await page.goto('/temas');
		await expect(page.getByRole('heading', { name: 'Temas disponíveis' })).toBeVisible();

		await page.getByRole('button', { name: 'Novo tema' }).click();

		const modal = page.getByRole('dialog');
		await expect(modal).toBeVisible();
		await modal.getByLabel('Nome do tema').fill(nomeTema);
		await modal.getByRole('button', { name: 'Cadastrar' }).click();
		await expect(modal).toBeHidden();

		const temaNaLista = page
			.locator('article')
			.filter({ has: page.getByRole('heading', { name: nomeTema, exact: true }) });
		await expect(temaNaLista).toBeVisible();

		// Recarrega para provar que o tema foi persistido, não só inserido no estado.
		await page.reload();
		await expect(temaNaLista).toBeVisible();

		page.once('dialog', (dialogo) => dialogo.accept());
		await temaNaLista.getByRole('button', { name: `Remover tema ${nomeTema}` }).click();

		await expect(page.getByRole('heading', { name: nomeTema, exact: true })).toHaveCount(0);
	});
});
