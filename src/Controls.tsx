import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Check,
  ChevronDown,
  ClipboardList,
  Copy,
  Download,
  Eye,
  Files,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { invoicePath, order, scenarios } from './order'
import type { Scenario } from './order'

export type Page = 'order' | 'requests' | 'documents'

function Demos({ current, select }: { current: Scenario; select: (s: Scenario) => void }) {
  const [open, setOpen] = useState(false)
  const host = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (e: Event) => {
      if (!host.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return (
    <div
      ref={host}
      className="demos"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          trigger.current?.focus()
        }
      }}
    >
      <button
        ref={trigger}
        className="demo-button"
        aria-expanded={open}
        aria-controls={open ? 'scenarios' : undefined}
        onClick={() => setOpen(!open)}
        title="Переключить состояние заявки"
      >
        <SlidersHorizontal size={16} />
        <span>
          Демо<span className="demo-long">-режим</span>
        </span>
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="demo-list" id="scenarios" role="group" aria-label="Сценарии демо">
          <h2>Состояние заявки</h2>
          {scenarios.map((s) => (
            <button
              key={s.id}
              aria-pressed={current === s.id}
              onClick={() => {
                setOpen(false)
                trigger.current?.focus()
                select(s.id)
              }}
            >
              <span>
                {s.label}
                <small>{s.note}</small>
              </span>
              {current === s.id && <Check size={17} />}
            </button>
          ))}
          <p>Переключение меняет только демонстрацию.</p>
        </div>
      )}
    </div>
  )
}

export function Header({
  page,
  scenario,
  showPayer,
  changeScenario,
}: {
  page: Page
  scenario: Scenario
  showPayer: () => void
  changeScenario: (s: Scenario) => void
}) {
  return (
    <header className="topbar">
      <div className="wrap topbar-body">
        <a className="brand" href="#order" aria-label="Гектор · К заявке">
          <img src="./mark.svg" alt="" width="35" height="37" />
          Гектор
        </a>
        <nav aria-label="Кабинет покупателя">
          <a href="#requests" aria-current={page !== 'documents' ? 'location' : undefined}>
            <ClipboardList size={18} />
            Заявки
          </a>
          <a href="#documents" aria-current={page === 'documents' ? 'page' : undefined}>
            <Files size={18} />
            Документы
          </a>
        </nav>
        <div className="account">
          <Demos current={scenario} select={changeScenario} />
          <span className="split" />
          <button
            className="profile"
            aria-label={'Реквизиты плательщика ' + order.payer.name}
            onClick={showPayer}
          >
            <span className="avatar">УП</span>
            <span className="company">{order.payer.name}</span>
            <ChevronDown size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [result, setResult] = useState('')
  useEffect(() => {
    if (!result) return
    const t = window.setTimeout(() => setResult(''), 2000)
    return () => window.clearTimeout(t)
  }, [result])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setResult('Скопировано')
    } catch {
      setResult('Выделите текст вручную')
    }
  }
  return (
    <button
      className="icon-button copy"
      aria-label={'Скопировать ' + label}
      title={'Скопировать ' + label}
      onClick={copy}
    >
      {result === 'Скопировано' ? <Check size={17} /> : <Copy size={17} />}
      <span className="copy-result" role="status">
        {result}
      </span>
    </button>
  )
}

export function DownloadLink() {
  return (
    <a className="button primary" download={order.invoice.filename} href={invoicePath}>
      <Download size={18} />
      Скачать счёт<span className="pdf-tag">PDF</span>
    </a>
  )
}

export function InvoiceActions({ preview }: { preview: () => void }) {
  return (
    <div className="invoice-actions">
      <DownloadLink />
      <button
        className="button secondary preview"
        onClick={preview}
        title="Посмотреть счёт"
        aria-label="Посмотреть счёт"
      >
        <Eye size={19} />
      </button>
    </div>
  )
}

export function Modal({
  title,
  children,
  close,
  wide = false,
}: {
  title: string
  children: ReactNode
  close: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className={wide ? 'wide' : ''}
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-heading">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-button" aria-label="Закрыть" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
