import type { Page } from '@playwright/test';

export function generateRandomCpf() {
	const n = 9;
	const n1 = Math.round(Math.random() * n);
	const n2 = Math.round(Math.random() * n);
	const n3 = Math.round(Math.random() * n);
	const n4 = Math.round(Math.random() * n);
	const n5 = Math.round(Math.random() * n);
	const n6 = Math.round(Math.random() * n);
	const n7 = Math.round(Math.random() * n);
	const n8 = Math.round(Math.random() * n);
	const n9 = Math.round(Math.random() * n);

	let d1 = n9 * 2 + n8 * 3 + n7 * 4 + n6 * 5 + n5 * 6 + n4 * 7 + n3 * 8 + n2 * 9 + n1 * 10;
	d1 = 11 - (d1 % 11);
	if (d1 >= 10) d1 = 0;

	let d2 =
		d1 * 2 + n9 * 3 + n8 * 4 + n7 * 5 + n6 * 6 + n5 * 7 + n4 * 8 + n3 * 9 + n2 * 10 + n1 * 11;
	d2 = 11 - (d2 % 11);
	if (d2 >= 10) d2 = 0;

	return `${n1}${n2}${n3}${n4}${n5}${n6}${n7}${n8}${n9}${d1}${d2}`;
}

export function generateRandomNumericCnpj() {
	const n = 9;
	const n1 = Math.round(Math.random() * n);
	const n2 = Math.round(Math.random() * n);
	const n3 = Math.round(Math.random() * n);
	const n4 = Math.round(Math.random() * n);
	const n5 = Math.round(Math.random() * n);
	const n6 = Math.round(Math.random() * n);
	const n7 = Math.round(Math.random() * n);
	const n8 = Math.round(Math.random() * n);
	const n9 = 0;
	const n10 = 0;
	const n11 = 0;
	const n12 = 1;
	let d1 =
		n12 * 2 +
		n11 * 3 +
		n10 * 4 +
		n9 * 5 +
		n8 * 6 +
		n7 * 7 +
		n6 * 8 +
		n5 * 9 +
		n4 * 2 +
		n3 * 3 +
		n2 * 4 +
		n1 * 5;
	d1 = 11 - (d1 % 11);
	if (d1 >= 10) d1 = 0;
	let d2 =
		d1 * 2 +
		n12 * 3 +
		n11 * 4 +
		n10 * 5 +
		n9 * 6 +
		n8 * 7 +
		n7 * 8 +
		n6 * 9 +
		n5 * 2 +
		n4 * 3 +
		n3 * 4 +
		n2 * 5 +
		n1 * 6;
	d2 = 11 - (d2 % 11);
	if (d2 >= 10) d2 = 0;
	// return ""+n1+n2+"."+n3+n4+n5+"."+n6+n7+n8+"/0001-"+d1+d2;
	return `${n1}${n2}${n3}${n4}${n5}${n6}${n7}${n8}0001${d1}${d2}`;
}

export function generateRandomCnpj() {
	const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

	const baseChars = Array.from(
		{ length: 12 },
		() => ALPHANUMERIC_CHARS[Math.floor(Math.random() * ALPHANUMERIC_CHARS.length)],
	);
	const baseValues = baseChars.map((char) => char.charCodeAt(0) - 48);

	let t = 0;
	for (let i = 0, p = 5; i < 12; i++, p--) {
		p = p < 2 ? 9 : p;
		t += baseValues[i] * p;
	}
	const d1 = ((10 * t) % 11) % 10;

	const valuesWithD1 = [...baseValues, d1];
	t = 0;
	for (let i = 0, p = 6; i < 13; i++, p--) {
		p = p < 2 ? 9 : p;
		t += valuesWithD1[i] * p;
	}
	const d2 = ((10 * t) % 11) % 10;

	return `${baseChars.join('')}${d1}${d2}`;
}

export function generateRandomCpfOrCnpj(type: 'cpf' | 'cnpj' | 'cnpj_alf' | 'random' = 'random') {
	if (type === 'cpf') return generateRandomCpf();
	if (type === 'cnpj') return generateRandomNumericCnpj();
	if (type === 'cnpj_alf') return generateRandomCnpj();
	const generators = [generateRandomCpf, generateRandomNumericCnpj, generateRandomCnpj];
	return generators[Math.floor(Math.random() * generators.length)]();
}

export async function pickRandomReactSelectOption({
	page,
	id,
	placeholder = 'Sel.:',
}: {
	page: Page;
	id: string;
	placeholder?: string;
}) {
	const container = page.locator(`[id="${id}"]`);
	const trigger = container
		.locator('.css-cp01gg-control, [class*="-control"]')
		.first()
		.or(container.locator('div').filter({ hasText: placeholder.trim() }).first());

	const options_locator = page.locator('[role="option"], [id*="react-select-"][id*="-option-"]');

	for (let attempt = 0; attempt < 20; attempt++) {
		await trigger.click();
		await options_locator.first().waitFor({ timeout: 3_000 }).catch(() => null);

		const count = await options_locator.count();
		if (count > 0) {
			const texts = await options_locator.allInnerTexts();
			if (!(texts.length === 1 && texts[0].includes('Carregando'))) {
				const random_index = Math.floor(Math.random() * texts.length);
				await options_locator.nth(random_index).click();
				return;
			}
		}

		await page.keyboard.press('Escape');
		await page.waitForTimeout(250);
	}

	throw new Error(
		`pickRandomReactSelectOption: opções de [id="${id}"] não foram carregadas após várias tentativas.`,
	);
}
