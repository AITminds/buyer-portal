import { ArrowUpRight, Building2, CircleCheck, Info } from 'lucide-react'
import { useState } from 'react'
import { CopyButton, DownloadLink, Modal } from './Controls'
import { invoicePath, missingLabel, order, qty, etaText, money } from './order'
import type { Line, Snapshot } from './order'
import { ProductArt } from './ProductArt'

export type Overlay = 'buyer' | 'preview' | 'approval' | Line

function Preview() {
  const [zoomed, setZoomed] = useState(false)
  return (
    <div className="preview-scroll">
      <button
        type="button"
        className="sheet"
        aria-label={zoomed ? 'Уменьшить счёт' : 'Увеличить счёт'}
        aria-pressed={zoomed}
        onClick={() => setZoomed(!zoomed)}
      >
        <img
          src="./materials/invoice-preview.png"
          alt="Первая и единственная страница счёта DEMO-853933 за 9 позиций на сумму 131 786 рублей"
        />
      </button>
    </div>
  )
}

export function Details({
  overlay,
  close,
  confirm,
  state,
}: {
  overlay: Overlay
  close: () => void
  confirm: () => void
  state: Snapshot
}) {
  const { payer, invoice } = order
  if (overlay === 'buyer') {
    return (
      <Modal title="Реквизиты плательщика" close={close}>
        <div className="detail">
          <div className="party">
            <Building2 size={22} />
            {payer.name}
          </div>
          <dl>
            <dt>ИНН</dt>
            <dd>
              {payer.inn}
              <CopyButton label="ИНН" text={payer.inn} />
            </dd>
            <dt>КПП</dt>
            <dd>
              {payer.kpp}
              <CopyButton label="КПП" text={payer.kpp} />
            </dd>
            <dt>Адрес</dt>
            <dd>{payer.address}</dd>
            <dt>Эл. почта</dt>
            <dd>{payer.email}</dd>
          </dl>
          <p className="info">
            <Info size={16} />
            {payer.note}
          </p>
        </div>
      </Modal>
    )
  }
  if (overlay === 'preview') {
    return (
      <Modal wide title={'Счёт № ' + invoice.number} close={close}>
        <div className="pdf-content">
          <p className="info">
            <Info size={16} />
            {invoice.note} В PDF зафиксированы данные на дату выставления.
          </p>
          <Preview />
        </div>
        <div className="dialog-footer">
          <a href={invoicePath} className="link" target="_blank" rel="noopener">
            Открыть отдельно <ArrowUpRight size={15} />
          </a>
          <DownloadLink />
        </div>
      </Modal>
    )
  }
  if (overlay === 'approval') {
    const missing = state.lines.find((l) => !l.offer)
    return (
      <Modal title="Согласовать состав заявки?" close={close}>
        <div className="detail">
          <p>
            В предложение входят {state.count} позиций на <strong>{money(state.total!)}</strong>.
          </p>
          <p>
            В заказ не войдёт «{missing?.clientName}» ({missing && qty(missing)}).
          </p>
          <p className="info">
            <Info size={16} />
            Это демонстрация. Подтверждение изменит только состояние страницы.
          </p>
        </div>
        <div className="dialog-footer">
          <button className="button secondary" onClick={close}>
            Вернуться
          </button>
          <button className="button primary" onClick={confirm}>
            <CircleCheck size={17} />
            Согласовать
          </button>
        </div>
      </Modal>
    )
  }
  const line = overlay
  const offer = line.offer
  return (
    <Modal title={'Позиция № ' + line.id} close={close}>
      <div className="detail">
        <p className="mini-label">Ваша заявка</p>
        <h3>{line.clientName}</h3>
        <div className="detail-product">
          <span className="thumb">
            <ProductArt id={line.id} />
          </span>
          <div>
            <p className="mini-label">Предложение поставщика</p>
            <h3>{line.offer ? line.offer.name : missingLabel[line.status]}</h3>
            {offer && (
              <small>
                Арт. {offer.sku}
                <CopyButton label="артикул" text={offer.sku} />
              </small>
            )}
          </div>
        </div>
        <dl>
          <dt>Количество</dt>
          <dd>{qty(line)}</dd>
          {offer && (
            <>
              <dt>Цена за ед.</dt>
              <dd>{money(offer.price)}</dd>
              <dt>Сумма</dt>
              <dd>
                <strong>{money(offer.total)}</strong>
              </dd>
              <dt>Отгрузка</dt>
              <dd>{offer.eta ? etaText(offer.eta) : 'Срок уточняется'}</dd>
            </>
          )}
        </dl>
        {!offer && (
          <p className="info">
            <Info size={16} />
            {line.status === 'pending'
              ? 'Пока нет цены и срока отгрузки. Позиция не входит в сумму.'
              : 'Позиция не входит в счёт. Стоимость не начислена.'}
          </p>
        )}
      </div>
    </Modal>
  )
}
