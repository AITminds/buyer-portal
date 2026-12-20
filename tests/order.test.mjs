import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import {
  filterLines,
  invoicePath,
  money,
  order,
  parseScenario,
  scenarios,
  snapshot,
} from '../src/order.ts'

test('Исходная заявка воспроизводит девять строк PDF и все запросы покупателя', () => {
  const state = snapshot(parseScenario(null))
  assert.equal(order.number, '853933')
  assert.equal(state.scenario, 'matching')
  assert.equal(state.lines.length, order.totalCount)
  assert.equal(new Set(state.lines.map((l) => l.id)).size, 10)
  assert.equal(state.count, 9)
  assert.equal(state.payment, 'unpaid')
  assert.equal(state.total, 13178600)
  assert.equal(state.total, order.totalKopecks)
  assert.equal(money(state.total).replaceAll(/\s/g, ' '), '131 786 ₽')
  state.lines.forEach((line, i) => {
    assert.equal(line.clientName, order.items[i].clientName)
    if (!line.offer) return
    assert.equal(line.offer.total, line.quantity * line.offer.price)
    assert.equal(line.offer.name, order.items[i].supplierName)
    assert.equal(line.offer.eta, order.items[i].shippingEta)
  })
})

test('Десятый товар остаётся без цены даже после согласования девяти', () => {
  for (const s of scenarios) assert.equal(snapshot(s.id).lines.at(-1).offer, null)
  assert.equal(snapshot('matching').lines.at(-1).status, 'pending')
  assert.equal(snapshot('review').lines.at(-1).status, 'unavailable')
  assert.equal(snapshot('agreed').lines.at(-1).status, 'excluded')
})

test('У новой заявки нет счёта, предложений и нулевого итога', () => {
  const state = snapshot('received')
  assert.equal(state.total, null)
  assert.equal(state.payment, 'none')
  assert.ok(state.lines.every((l) => !l.offer && l.status === 'pending'))
})

test('Оплата не меняет состав, сумму и этап обработки', () => {
  const a = snapshot('agreed'),
    b = snapshot('paid')
  assert.equal(a.step, b.step)
  assert.equal(a.total, b.total)
  assert.deepEqual(a.lines, b.lines)
  assert.equal(a.payment, 'unpaid')
  assert.equal(b.payment, 'paid')
  assert.equal(parseScenario('other'), 'matching')
})

test('Поиск по исходному названию, замене и артикулу в пределах фильтра', () => {
  const { lines } = snapshot('matching')
  const ids = (f, q) => filterLines(lines, f, q).map((l) => l.id)
  assert.deepEqual(ids('remaining', ''), [10])
  assert.deepEqual(ids('all', 'НПВХ'), [1, 2])
  assert.deepEqual(ids('matched', 'sinikon'), [1])
  assert.deepEqual(ids('all', 'demo005'), [5])
  assert.deepEqual(ids('all', '110х3,2'), [1])
  assert.deepEqual(ids('matched', 'DN160/110'), [])
  assert.deepEqual(ids('remaining', 'тройник'), [10])
  assert.equal(snapshot('matching').total, 13178600)
})

test('Скачивается оригинальный учебный счёт, без изменений', () => {
  const pdf = readFileSync(new URL('../public/' + invoicePath, import.meta.url))
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-')
  assert.equal(
    createHash('sha256').update(pdf).digest('hex'),
    '2ef1a0789df8505bd1e3615409a79b0af3f1978f07ba7931021730a383d8c7fd',
  )
})
