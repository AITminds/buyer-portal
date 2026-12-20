import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ChevronRight, Clock3, CornerDownRight, Search, SearchX, Truck, X } from 'lucide-react'
import { filterLines, missingLabel, money, qty, etaText } from './order'
import type { Line, Filter, Snapshot } from './order'
import { ProductArt } from './ProductArt'

function Shipment({ line }: { line: Line }) {
  const eta = line.offer?.eta
  if (!eta) return <span className="subtle">{line.offer ? 'Уточняется' : '—'}</span>
  const parts = etaText(eta).split(' после ')
  return (
    <>
      {parts[0]?.replace(/рабочих|рабочий/, 'раб.')}
      {parts[1] && <small>после {parts[1]}</small>}
    </>
  )
}

export function LineName({ line }: { line: Line }) {
  return (
    <span className="line-product">
      <span className="thumb">
        <ProductArt id={line.id} />
      </span>
      <span className="product-title">
        {line.offer ? (
          <>
            <strong>
              <span className="sr">Предложение поставщика. </span>
              {line.offer.name}
            </strong>
            <small>
              <CornerDownRight size={13} />
              <span>В заявке — {line.clientName}</span>
            </small>
          </>
        ) : (
          <>
            <strong>{line.clientName}</strong>
            <small className="waiting">
              <Clock3 size={14} />
              {missingLabel[line.status]}
            </small>
          </>
        )}
      </span>
    </span>
  )
}

function PositionRow({ line, open }: { line: Line; open: () => void }) {
  return (
    <button
      type="button"
      className={'line-row item-grid' + (line.offer ? '' : ' no-offer')}
      onClick={open}
      aria-haspopup="dialog"
    >
      <span className="row-id">{line.id}</span>
      <LineName line={line} />
      <span className="count">
        <span className="sr">Количество </span>
        {qty(line)}
      </span>
      <span className="unit-price">
        <span className="sr">Цена за единицу </span>
        {line.offer ? money(line.offer.price) : <span className="subtle">—</span>}
      </span>
      <span className="line-total">
        <span className="sr">Сумма </span>
        {line.offer ? money(line.offer.total) : <span className="subtle">—</span>}
      </span>
      <span className="eta">
        <span className="sr">Отгрузка </span>
        <span className="shipment-label" aria-hidden="true">
          <Truck size={15} /> Отгрузка{line.offer?.eta ? ' через' : ''}{' '}
        </span>
        <Shipment line={line} />
      </span>
      <ChevronRight className="line-chevron" size={18} />
    </button>
  )
}

type Props = {
  state: Snapshot
  focusPending: number
  openLine: (line: Line) => void
}

export function Positions({ state, focusPending, openLine }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [printing, setPrinting] = useState(false)
  const section = useRef<HTMLElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const { lines, count, total, unmatchedLabel } = state
  const visible = printing ? lines : filterLines(lines, filter, query)
  // В печатной версии всегда весь состав заявки. Экранный фильтр сохраняется.
  useEffect(() => {
    const showAll = () => flushSync(() => setPrinting(true))
    const restore = () => setPrinting(false)
    window.addEventListener('beforeprint', showAll)
    window.addEventListener('afterprint', restore)
    return () => {
      window.removeEventListener('beforeprint', showAll)
      window.removeEventListener('afterprint', restore)
    }
  }, [])
  const filters: [Filter, string, number][] = [
    ['all', 'Все', lines.length],
    ['matched', 'Подобраны', count],
    ['remaining', unmatchedLabel, lines.length - count],
  ]
  useEffect(() => {
    if (!focusPending) return
    setFilter('remaining')
    setQuery('')
    section.current?.focus({ preventScroll: true })
    section.current?.scrollIntoView({ block: 'start' })
  }, [focusPending])
  const reset = () => {
    setQuery('')
    setFilter('all')
  }

  return (
    <section ref={section} className="panel positions" tabIndex={-1} aria-labelledby="lines-title">
      <div className="toolbar">
        <h2 id="lines-title">Позиции заявки</h2>
        <div className="filters" role="group" aria-label="Фильтр по статусу">
          {filters.map(([key, name, n]) => (
            <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {name}
              <span>{n}</span>
            </button>
          ))}
        </div>
        <div className="search">
          <Search size={17} />
          <input
            ref={search}
            type="text"
            inputMode="search"
            aria-label="Поиск по товару или артикулу"
            placeholder="Товар или артикул"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setQuery('')
            }}
          />
          {query && (
            <button
              className="icon-button"
              aria-label="Очистить поиск"
              onClick={() => {
                setQuery('')
                search.current?.focus()
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="item-grid table-labels" aria-hidden="true">
        <span>№</span>
        <span>Предложение поставщика</span>
        <span>Кол-во</span>
        <span>Цена за ед.</span>
        <span>Сумма</span>
        <span>Отгрузка</span>
      </div>
      <div className="sr" role="status">
        Показано {visible.length} из {lines.length}
      </div>
      {visible.length ? (
        <ol className="line-list">
          {visible.map((line) => (
            <li key={line.id}>
              <PositionRow line={line} open={() => openLine(line)} />
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty">
          <SearchX size={30} />
          <h3>{query ? 'Ничего не нашли' : 'Здесь пока нет товаров'}</h3>
          <p>
            {query
              ? 'Проверьте название или попробуйте другой артикул.'
              : 'Попробуйте выбрать другой статус.'}
          </p>
          <button className="link" onClick={reset}>
            Показать все позиции
          </button>
        </div>
      )}
      <div className="positions-footer">
        <span>
          Показано {visible.length} из {lines.length}
        </span>
        {visible.length < lines.length && (
          <button className="link reset" onClick={reset}>
            Сбросить
          </button>
        )}
        <span className="order-total">
          {total === null ? (
            'Подбираем товары'
          ) : (
            <>
              За {count} позиций в счёте <strong>{money(total)}</strong>
            </>
          )}
        </span>
      </div>
    </section>
  )
}
