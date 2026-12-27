import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface AgeWarningProps {
  onAccept: () => void
  onDecline: () => void
}

export default function AgeWarning({ onAccept, onDecline }: AgeWarningProps) {
  const { t } = useTranslation()

  return (
    <div className="age-gate-page">
      <section className="age-gate-card" role="dialog" aria-modal="true" aria-labelledby="age-gate-title" aria-describedby="age-gate-message"
        onKeyDown={(event) => {
          if (event.key !== 'Tab') return
          const buttons = event.currentTarget.querySelectorAll('button')
          if (event.shiftKey && document.activeElement === buttons[0]) {
            event.preventDefault()
            buttons[buttons.length - 1]?.focus()
          } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
            event.preventDefault()
            buttons[0]?.focus()
          }
        }}
      >
        <div className="age-gate-brand">
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>{t('brand')}</span>
        </div>
        <span className="eyebrow">{t('ageGate.eyebrow')}</span>
        <h2 id="age-gate-title">{t('ageGate.title')}</h2>
        <p id="age-gate-message">{t('ageGate.message')}</p>
        <div className="age-gate-actions">
          <button className="age-gate-accept" onClick={onAccept} autoFocus>{t('ageGate.accept')}</button>
          <button className="age-gate-decline" onClick={onDecline}>{t('ageGate.decline')}</button>
        </div>
      </section>
    </div>
  )
}
