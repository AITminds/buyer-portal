import { ArrowRight, Check, FileClock } from 'lucide-react'
import { InvoiceActions } from './Controls'
import { money, steps } from './order'
import type { Snapshot } from './order'
import { Parcels } from './Parcels'

const headlines = {
  received: 'Заявка принята',
  matching: 'Подбираем товары',
  review: 'Проверьте предложение',
  agreed: 'Состав согласован',
  paid: 'Состав согласован',
}

export function PaymentLabel({ payment }: { payment: string }) {
  if (payment === 'none') return null
  const paid = payment === 'paid'
  return (
    <span className={'badge ' + (paid ? 'paid' : 'unpaid')}>
      <i />
      {paid ? 'Оплачено' : 'Не оплачено'}
    </span>
  )
}

export function Summary({
  state,
  onPending,
  preview,
  approve,
}: {
  state: Snapshot
  onPending: () => void
  preview: () => void
  approve: () => void
}) {
  const { scenario, step, count, payment, total, lines } = state
  return (
    <div className="summary" aria-live="polite">
      <section className="progress-panel panel" aria-label="Обработка заявки">
        <Parcels />
        <div className="progress-info">
          <h2>{headlines[scenario]}</h2>
          {scenario === 'received' && (
            <p>
              Проверяем список из {lines.length} позиций. Дальше подберём товары у поставщиков. От вас
              пока ничего не требуется.
            </p>
          )}
          {scenario === 'matching' && (
            <p>
              Подобрали{' '}
              <strong>
                {count} из {lines.length} позиций
              </strong>
              .{' '}
              <button className="link" onClick={onPending}>
                Что осталось?
              </button>
              <br />
              Пока от вас ничего не требуется.
            </p>
          )}
          {scenario === 'review' && (
            <>
              <p>Тройник DN160/110 пока недоступен. Проверьте остальные {count} позиций.</p>
              <button className="link" onClick={approve}>
                Согласовать состав <ArrowRight size={15} />
              </button>
            </>
          )}
          {scenario === 'agreed' && (
            <p>
              Согласовали {count} позиций без тройника DN160/110. После оплаты начнём сборку. Учебный счёт
              оплачивать не нужно.
            </p>
          )}
          {scenario === 'paid' && (
            <p>
              Собираем {count} согласованных позиций для отгрузки. Дополнительных действий от вас не
              требуется.
            </p>
          )}
        </div>
        <ol className="steps" aria-label="Этапы обработки">
          {steps.map((title, i) => {
            const reached = i <= step
            const done = reached && (i < step || state.agreed)
            return (
              <li
                key={title}
                className={done ? 'done' : reached ? 'now' : ''}
                aria-current={i === step ? 'step' : undefined}
              >
                <span className="point">{done && <Check strokeWidth={3.2} size={13} />}</span>
                <span>
                  <span className="sr">{done ? 'Выполнено. ' : reached ? 'Сейчас. ' : 'Далее. '}</span>
                  {title}
                </span>
              </li>
            )
          })}
        </ol>
      </section>
      <section className="invoice-panel panel" aria-label="Счёт и оплата">
        {total === null ? (
          <div className="invoice-empty">
            <FileClock size={29} />
            <h2>Счёт ещё не выставлен</h2>
            <p>Цена и сроки отгрузки появятся, когда подберём товары.</p>
          </div>
        ) : (
          <>
            <div className="invoice-top">
              <h2>{scenario === 'matching' ? 'Предварительная сумма' : 'Сумма счёта'}</h2>
              <PaymentLabel payment={payment} />
            </div>
            <strong className="amount">{money(total)}</strong>
            <p>
              {scenario === 'matching'
                ? 'За ' + count + ' позиций. Итог может измениться.'
                : scenario === 'paid'
                  ? 'В PDF указан статус на момент выставления.'
                  : 'В счёте ' + count + ' позиций без тройника DN160/110.'}
            </p>
            <InvoiceActions preview={preview} />
          </>
        )}
      </section>
    </div>
  )
}
