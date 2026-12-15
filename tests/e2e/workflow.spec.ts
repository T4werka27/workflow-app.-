import { test, expect } from '@playwright/test'

test.describe('WorkFlow E2E: полный цикл заявки и защита после logout', () => {
  test('login -> create request -> assign -> change status -> comment -> logout', async ({ page }) => {
    await page.goto('/login')
    await page.waitForTimeout(800)

    await page.getByRole('button', { name: /Operator/i }).click()
    await page.getByRole('button', { name: 'Войти в систему' }).click()
    await expect(page).toHaveURL(/\/requests/)

    const uniqueTitle = `E2E Автотест заявки ${Date.now()}`
    await page.getByRole('button', { name: '+ Создать заявку' }).click()
    await page.waitForTimeout(400)
    await page.locator('#req-title').fill(uniqueTitle)
    await page.locator('#req-desc').fill('Проверка полного сквозного сценария в Playwright')
    await page.locator('button[type="submit"]').click()

    const createdLink = page.getByRole('link', { name: uniqueTitle }).first()
    await expect(createdLink).toBeVisible()
    await createdLink.click()
    await expect(page).toHaveURL(/\/requests\/req-/)
    await page.waitForTimeout(600)

    await page.getByRole('button', { name: 'Назначить исполнителя' }).click()
    await page.locator('select').last().selectOption('u-agent-1')
    await page.getByRole('button', { name: 'Назначить', exact: true }).click()
    await expect(page.getByText('Алексей Смирнов').first()).toBeVisible()

    await page.getByRole('button', { name: 'В работе' }).click()
    await page.getByRole('button', { name: 'Подтвердить' }).click()

    await page.getByRole('button', { name: 'Решена' }).click()
    await page.locator('textarea').last().fill('Проблема успешно устранена автотестом')
    await page.getByRole('button', { name: 'Подтвердить' }).click()
    await expect(page.getByText('Проблема успешно устранена автотестом')).toBeVisible()

    await page.locator('#comment-box').fill('Финальный комментарий E2E-теста')
    await page.getByRole('button', { name: 'Отправить комментарий' }).click()
    await expect(page.getByText('Финальный комментарий E2E-теста')).toBeVisible()

    await page.getByRole('button', { name: 'Выйти' }).click()
    await expect(page).toHaveURL(/\/login/)

    await page.goto('/requests')
    await expect(page).toHaveURL(/\/login/)
  })
})
