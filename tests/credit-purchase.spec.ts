import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`Credit purchase preserves configuration at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const site = process.env.DACHA_VERIFY_URL ?? "/";
    let payload: unknown;
    await page.route("**/api/lead", async route => {
      payload = route.request().postDataJSON();
      await route.fulfill({ json: { accepted: true, id: "intercepted" } });
    });
    await page.route(/^https:\/\/mc\.yandex\./, route => route.abort());
    await page.goto(site);
    await expect(page.getByText("Дачу можно купить в кредит от 10%", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: /^Просто дача\s24$/ }).click();
    const dialog = page.getByRole("dialog");
    const cash = dialog.getByRole("tab", { name: "Оплатить сразу" });
    const credit = dialog.getByRole("tab", { name: "Купить в кредит" });
    const total = dialog.locator(".lead-total");
    await expect(total).toContainText("Итого");
    await expect(cash).toHaveAttribute("aria-selected", "true");
    await dialog.getByRole("switch", { name: /Добавить сборку/ }).check();
    await credit.click();
    await expect(credit).toHaveAttribute("aria-selected", "true");
    await expect(dialog.locator(".lead-total + .credit-payment")).toBeVisible();
    await dialog.getByLabel("Имя", { exact: true }).fill("Проверка");
    await dialog.getByLabel("Телефон", { exact: true }).fill("9991234567");
    await dialog.getByRole("checkbox", { name: /Соглашаюсь/ }).check();
    await dialog.getByRole("button", { name: "Узнать условия кредита" }).click();
    await expect(dialog.getByRole("status")).toContainText("Спасибо");
    expect(payload).toMatchObject({ interest: "Покупка в кредит", project: "dacha-24", format: "assembly" });
    await dialog.getByRole("button", { name: "Закрыть проект" }).click();
    await page.getByRole("button", { name: "Можно в кредит", exact: true }).first().click();
    await expect(page.getByRole("dialog", { name: "Условия покупки выбранной дачи" }).getByLabel("Телефон")).toBeVisible();
  });
}
