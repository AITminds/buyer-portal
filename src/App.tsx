import { useEffect, useState } from 'react'
import { Building2, ChevronRight, FileText, Info, Printer } from 'lucide-react'
import { Header, CopyButton, InvoiceActions } from './Controls'
import type { Page } from './Controls'
import { Summary, PaymentLabel } from './Summary'
import { Positions } from './Positions'
import { Details } from './Details'
import type { Overlay } from './Details'
import { ArtDefinitions } from './ProductArt'
import { money, order, parseScenario, scenarios, snapshot } from './order'
import type { Scenario, Snapshot } from './order'

function currentRoute() {
  const page: Page =
    location.hash === '#requests' ? 'requests' : location.hash === '#documents' ? 'documents' : 'order'
  const scenario = parseScenario(new URLSearchParams(location.search).get('demo'))
  return { page, scenario }
}

const requestTitle = 'Заявка № ' + order.number
const titles = { order: requestTitle, requests: 'Заявки', documents: 'Документы' }

function Related({ page, state, preview }: { page: Page; state: Snapshot; preview: () => void }) {
  const payment = <PaymentLabel payment={state.payment} />
  if (page === 'requests') {
    return (
      <section className="panel">
        <a className="related" href="#order">
          <div>
            <h2>{requestTitle}</h2>
            <p>
              {scenarios.find((s) => s.id === state.scenario)?.label} · Подобрано {state.count} из{' '}
              {state.lines.length}
            </p>
          </div>
          <div className="related-amount">
            {state.total !== null && <strong>{money(state.total)}</strong>}
            {payment}
          </div>
          <ChevronRight size={21} />
        </a>
      </section>
    )
  }
  return (
    <section className="panel">
      {state.total === null ? (
        <div className="empty">
          <FileText size={30} />
          <h2>Счёт ещё не выставлен</h2>
          <p>Документ появится после подбора товаров.</p>
          <a href="#order" className="link">
            К заявке
          </a>
        </div>
      ) : (
        <div className="related document">
          <FileText size={28} />
          <div>
            <h2>Счёт № {order.invoice.number}</h2>
            <a className="link" href="#order">
              {requestTitle}
            </a>
          </div>
          <div className="related-amount">
            <strong>{money(state.total)}</strong>
            {payment}
          </div>
          <InvoiceActions preview={preview} />
        </div>
      )}
      {state.scenario === 'paid' && (
        <p className="info">В PDF указан статус на момент выставления счёта.</p>
      )}
    </section>
  )
}

export function App() {
  const [{ page, scenario }, setRoute] = useState(currentRoute)
  const [focusPending, setFocusPending] = useState(0)
  const [overlay, setOverlay] = useState<Overlay | null>(null)
  const state = snapshot(scenario)
  function navigate() {
    setRoute(currentRoute())
    setFocusPending(0)
    setOverlay(null)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    window.addEventListener('hashchange', navigate)
    window.addEventListener('popstate', navigate)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('popstate', navigate)
    }
  }, [])
  useEffect(() => {
    document.title = titles[page] + ' · Гектор'
  }, [page])

  function changeScenario(next: Scenario) {
    const url = new URL(location.href)
    if (next === 'matching') url.searchParams.delete('demo')
    else url.searchParams.set('demo', next)
    url.hash = ''
    if (url.href !== location.href) history.pushState(null, '', url)
    navigate()
  }
  const preview = () => setOverlay('preview')
  const showPayer = () => setOverlay('buyer')

  return (
    <>
      <ArtDefinitions />
      <a
        href="#content"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        К содержанию
      </a>
      <Header page={page} scenario={scenario} changeScenario={changeScenario} showPayer={showPayer} />
      <main className="wrap" id="content" tabIndex={-1}>
        <div className="title-row">
          <h1>
            {titles[page]}
            {page === 'order' && <CopyButton text={order.number} label="номер заявки" />}
          </h1>
          <div className="title-actions">
            <button onClick={showPayer} className="button secondary payer-trigger">
              <Building2 size={17} />
              Реквизиты
            </button>
            {page === 'order' && (
              <button
                onClick={() => window.print()}
                className="button secondary print"
                aria-label="Распечатать заявку"
                title="Распечатать заявку"
              >
                <Printer size={17} />
                <span>Печать</span>
              </button>
            )}
          </div>
        </div>
        {page === 'order' ? (
          <>
            <Summary
              state={state}
              onPending={() => setFocusPending((n) => n + 1)}
              preview={preview}
              approve={() => setOverlay('approval')}
            />
            <Positions key={scenario} state={state} focusPending={focusPending} openLine={setOverlay} />
            <div className="print-data">
              {order.payer.name} · ИНН {order.payer.inn} · КПП {order.payer.kpp} · {order.payer.address} ·{' '}
              {order.payer.email}
            </div>
          </>
        ) : (
          <Related state={state} page={page} preview={preview} />
        )}
        <footer>
          <Info size={15} />
          Демонстрационные данные. Счёт не предназначен для оплаты.
        </footer>
      </main>
      {overlay && (
        <Details
          overlay={overlay}
          close={() => setOverlay(null)}
          state={state}
          confirm={() => changeScenario('agreed')}
        />
      )}
    </>
  )
}
