import { expect, test } from '@playwright/test'

async function add(page, title, category = 'Personal', date = '') {
  await page.getByLabel('Новая задача').fill(title)
  await page.getByLabel('Категория').selectOption(category)
  await page.getByLabel('Срок').fill(date)
  await page.getByRole('button', { name: 'Добавить' }).click()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('Поиск по части названия в двух списках и сброс по Escape', async ({ page }) => {
  await add(page, 'Проверить заказ')
  await add(page, 'Купить билеты')
  await add(page, 'Уточнить адрес заказа')
  await page.getByRole('checkbox').last().check()

  const search = page.getByRole('searchbox')
  await expect(page.getByText('Уточнить адрес заказа')).toBeHidden()
  await search.fill('  ЗАКАЗ  ')
  await expect(page.getByRole('status')).toContainText('2 из 3')
  await expect(page.getByRole('listitem')).toHaveText([/Проверить заказ/, /Уточнить адрес заказа/])
  await search.fill('дрес')
  await expect(page.getByRole('listitem')).toHaveText([/Уточнить адрес заказа/])
  await search.press('Escape')
  await expect(search).toHaveValue('')
  await expect(search).toBeFocused()
  await expect(page.getByRole('listitem')).toHaveText([/Проверить заказ/, /Купить билеты/])
})

test('Категория не участвует в поиске, сброс возвращает раскрытый раздел', async ({ page }) => {
  await add(page, 'Сдать отчет', 'Work')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: /Выполненные/ }).click()
  const search = page.getByRole('searchbox')
  await search.fill('   ')
  await expect(page.getByText('Сдать отчет')).toBeVisible()
  await search.fill('работа')
  await expect(page.getByText('Ничего не найдено')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(0)
  await page.getByRole('button', { name: 'Сбросить поиск' }).click()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('')
  await expect(page.getByText('Сдать отчет')).toBeVisible()
})

test('Правка второй одноименной задачи не меняет первую и скрытую', async ({ page }) => {
  await add(page, 'Забрать ключи')
  await add(page, 'Оплатить заказ', 'Shopping', '2027-01-11')
  await add(page, 'Оплатить заказ', 'Work', '2027-01-12')
  const rows = page.getByRole('listitem')
  await page.getByRole('searchbox').fill('заказ')
  await rows.nth(1).getByRole('button', { name: /Изменить/ }).click()
  await page.getByLabel('Изменить название').fill('Оплатить счет')
  await page.getByRole('button', { name: 'Сохранить' }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.locator('time')).toHaveAttribute('datetime', '2027-01-11')
  await page.getByRole('button', { name: 'Очистить поиск' }).click()
  await expect(page.getByRole('searchbox')).toBeFocused()
  await expect(rows).toHaveText([/Забрать ключи/, /Оплатить заказ/, /Оплатить счет/])
  await expect(rows.last().locator('time')).toHaveAttribute('datetime', '2027-01-12')
})

test('Выполнение, возврат и удаление найденной записи', async ({ page }) => {
  await add(page, 'Проверить смету')
  await add(page, 'Забрать заказ')
  await add(page, 'Уточнить адрес')
  await page.getByRole('checkbox').last().check()
  const search = page.getByRole('searchbox')
  await search.fill('заказ')
  await page.getByRole('checkbox').check()
  await expect(page.getByRole('list', { name: 'Выполненные' })).toContainText('Забрать заказ')
  await page.getByRole('checkbox').uncheck()
  await expect(page.getByRole('list', { name: 'Активные' })).toContainText('Забрать заказ')
  await page.getByRole('button', { name: /Удалить/ }).click()
  await expect(page.getByText('Ничего не найдено')).toBeVisible()
  await search.fill('')
  await page.getByRole('button', { name: /Выполненные/ }).click()
  await expect(page.getByRole('listitem')).toHaveText([/Проверить смету/, /Уточнить адрес/])
})

test('После перезагрузки обе группы и сроки сохранены, запрос пуст', async ({ page }) => {
  await add(page, 'Купить чай', 'Shopping', '2027-01-15')
  await add(page, 'Сдать отчет', 'Work')
  await page.getByRole('checkbox').last().check()
  await page.getByRole('searchbox').fill('чай')
  await page.reload()
  await expect(page.getByRole('searchbox')).toHaveValue('')
  await expect(page.getByRole('listitem')).toHaveText([/Купить чай.*Покупки/])
  await expect(page.locator('time')).toHaveAttribute('datetime', '2027-01-15')
  await page.getByRole('button', { name: /Выполненные/ }).click()
  await expect(page.getByRole('listitem').last()).toContainText('Сдать отчет')
  await expect(page.getByRole('checkbox').last()).toBeChecked()
})

test('Длинное название и кнопки помещаются на узком экране', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 750 })
  await add(page, 'Найти ' + 'А'.repeat(80), 'Shopping', '2027-01-15')
  await page.getByRole('searchbox').fill('найти')
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 750 })
    await expect(page.getByRole('button', { name: /Удалить/ })).toBeInViewport()
    expect(await page.locator('html').evaluate(el => el.scrollWidth)).toBeLessThanOrEqual(width)
  }
})
