import type { Page } from '@playwright/test';

export function pageHelpers(page: Page) {
	return {
		/**
		 * @param {string} selector - String que representa o id para react-hook-form do radio button.
		 * @param {string=} option - Opção a ser escolhida. Opcional.
		 * @returns Caso não haja option, retorna o índice do radio button escolhido.
		 */
		pickRadioOption: async (selector: string, option?: string) => {
			if (!option) {
				const promise = async () => {
					return await page
						.locator(`input[type="radio"][name="${selector}"]`)
						.all();
				};

				const options = await promise();
				const random_index = Math.floor(Math.random() * options.length);
				await options[random_index].click();
				return random_index;
			} else {
				await page
					.locator(`input[type="radio"][name="${selector}"][value="${option}"]`)
					.click();
				return;
			}
		},
		/**
		 * @param {string} selector - String que representa o id para react-hook-form do combobox.
		 * @param {string=} option - Opção a ser escolhida. Opcional.
		 */
		pickComboboxOption: async (selector: string, option?: string) => {
			if (!option) {
				await page.locator(`[id="${selector}"]`).click();
				const situation_index =
					Math.floor(
						Math.random() *
							(await page
								.locator(`[cmdk-item][data-rhf-id="${selector}"]`)
								.count()),
					) - 1;
				await page
					.locator(`[cmdk-item][data-rhf-id="${selector}"]`)
					.nth(situation_index)
					.click();
			} else {
				// TODO
			}
		},
		/**
		 * @param {string} selector - String que representa o id para react-hook-form do react-select.
		 * @param {string=} option - Opção a ser escolhida. Opcional.
		 * @returns Retorna a opção escolhida, automaticamente ou não, como string.
		 */
		pickReactSelectOption: async (
			selector: string,
			option?: { option: string; matcher: string } | string,
		) => {
			if (typeof option === 'object' && option.option && option.matcher) {
				await page
					.locator(`[id="${selector}"] div`)
					.filter({ hasText: option.matcher })
					.first()
					.click();
			} else {
				await page
					.locator(`[id="${selector}"] div`)
					.filter({ hasText: 'Sel.:' })
					.first()
					.click();
			}
			if (!option) {
				const other_activity_opts = await page
					.locator(`[id="${selector}"] div div [role=option]`)
					.all();
				const random_i = Math.floor(Math.random() * other_activity_opts.length);
				const random_opt = other_activity_opts[random_i];
				const random_opt_text = await random_opt.innerText();
				await random_opt.click();
				return random_opt_text;
			} else if (typeof option === 'string') {
				await page
					.locator(`[id="${selector}"] div div [role=option]`)
					.filter({ hasText: option })
					.click();
				return option;
			} else if (
				typeof option === 'object' &&
				option.option &&
				option.matcher
			) {
				await page
					.locator(`[id="${selector}"] div div [role=option]`)
					.getByText(option.option, { exact: true })
					.click();
			}
		},
		pickReactMultiSelectOption: async (selector: string, amount: number) => {
			await page.locator(`[id="react-select-${selector}-input"]`).click();

			const selected_options_text: string[] = [];

			for (let i = 0; i < amount; i++) {
				const available_options = await page
					.locator(`[id="${selector}"] div div [role=option]`)
					.all();

				if (available_options.length === 0) {
					break;
				}

				const random_i = Math.floor(Math.random() * available_options.length);
				const selected_option = available_options[random_i];
				const option_text = await selected_option.innerText();
				await selected_option.click();
				selected_options_text.push(option_text);

				if (i < amount - 1) {
					await page
						.locator(`[id="${selector}"]`)
						.locator('div')
						.filter({ hasText: option_text })
						.first()
						.click();
				}
			}

			return selected_options_text;
		},
	};
}
