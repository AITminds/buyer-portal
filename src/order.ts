import data from './order.json' with { type: 'json' }

export const order = data
export const invoicePath = './materials/' + order.invoice.filename

export const scenarios = [
  { id: 'received', step: 0, label: 'Заявка принята', note: 'Проверяем ваш список' },
  { id: 'matching', step: 1, label: 'Подбираем товары', note: 'Исходные данные · 9 из 10' },
  { id: 'review', step: 2, label: 'Нужно согласование', note: 'Предложение без одной позиции' },
  { id: 'agreed', step: 3, label: 'Состав согласован', note: 'Счёт ещё не оплачен' },
  { id: 'paid', step: 3, label: 'Оплата получена', note: 'Состав заказа не изменился' },
] as const
export type Scenario = (typeof scenarios)[number]['id']
export const steps = ['Принята', 'Подбор', 'Согласование', 'Оформлена']

export function parseScenario(key: string | null): Scenario {
  return scenarios.find((s) => s.id === key)?.id ?? 'matching'
}

type Item = (typeof data.items)[number]
export type Offer = {
  name: string
  sku: string
  price: number
  total: number
  eta: string | null
}
export type Line = Pick<Item, 'id' | 'clientName' | 'quantity' | 'unit'> &
  ({ status: 'matched'; offer: Offer } | { status: 'pending' | 'unavailable' | 'excluded'; offer: null })

function toLine(item: Item, scenario: Scenario): Line {
  const {
    id,
    clientName,
    quantity,
    unit,
    supplierName,
    supplierSku,
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta,
  } = item
  const base = { id, clientName, quantity, unit }
  if (scenario === 'received' || item.status === 'pending') {
    const status =
      scenario === 'review'
        ? 'unavailable'
        : scenario === 'agreed' || scenario === 'paid'
          ? 'excluded'
          : 'pending'
    return { ...base, status, offer: null }
  }
  if (
    !supplierName ||
    !supplierSku ||
    unitPriceKopecks === null ||
    lineTotalKopecks === null ||
    !Number.isSafeInteger(lineTotalKopecks) ||
    lineTotalKopecks !== quantity * unitPriceKopecks
  ) {
    throw new Error('Проверьте данные предложения по строке ' + id)
  }
  return {
    ...base,
    status: 'matched',
    offer: {
      name: supplierName,
      sku: supplierSku,
      price: unitPriceKopecks,
      total: lineTotalKopecks,
      eta: shippingEta,
    },
  }
}

export function snapshot(scenario: Scenario) {
  const lines = order.items.map((item) => toLine(item, scenario))
  const count = lines.filter((line) => line.offer).length
  // Ноль и отсутствие предложения означают разные вещи.
  const total = count ? lines.reduce((sum, line) => sum + (line.offer?.total ?? 0), 0) : null
  const payment = total === null ? 'none' : scenario === 'paid' ? 'paid' : order.paymentStatus
  const step = scenarios.find((s) => s.id === scenario)!.step
  const agreed = step === steps.length - 1
  const unmatchedLabel = agreed ? 'Исключены' : scenario === 'review' ? 'Без предложения' : 'В подборе'
  return { lines, scenario, step, count, total, payment, agreed, unmatchedLabel }
}
export type Snapshot = ReturnType<typeof snapshot>

export const missingLabel = {
  pending: 'Ожидает подбора',
  unavailable: 'Нет предложения',
  excluded: 'Не включено в заказ',
}

export type Filter = 'all' | 'matched' | 'remaining'
const normalize = (str: string) =>
  str
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[\s\-–.№,]+/g, '')
    .replace(/(\d)[×хx](?=\d)/g, '$1x')
export function filterLines(lines: Line[], filter: Filter, search: string): Line[] {
  const needle = normalize(search)
  return lines.filter(({ offer, clientName, id }) => {
    if ((filter === 'matched' && !offer) || (filter === 'remaining' && offer)) return false
    return (
      !needle ||
      [clientName, offer?.name, offer?.sku, String(id)].some(
        (value) => value && normalize(value).includes(needle),
      )
    )
  })
}

const rub = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: order.currency,
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})
export const money = (kopecks: number) => rub.format(kopecks / 100)
export const qty = (line: Line) => line.quantity + '\u00a0' + line.unit
export const etaText = (value: string) => value.replace(/(\d)-(\d)/g, '$1–$2')
