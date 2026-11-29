import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

interface AgeWarningProps {
  onAccept: () => void
  onDecline: () => void
}

export default function AgeWarning({ onAccept, onDecline }: AgeWarningProps) {
  const { t } = useTranslation()

  return (
    <main className="age-gate-page">
      <section className="age-gate-card" aria-labelledby="age-gate-title">
        <div className="age-gate-brand">
          <span className="brand-mark"><Sparkles size={18} /></span>
          <span>{t('brand')}</span>
        </div>
        <span className="eyebrow">{t('ageGate.eyebrow')}</span>
        <h1 id="age-gate-title">{t('ageGate.title')}</h1>
        <p>{t('ageGate.message')}</p>
        <div className="age-gate-actions">
          <button className="age-gate-accept" onClick={onAccept}>{t('ageGate.accept')}</button>
          <button className="age-gate-decline" onClick={onDecline}>{t('ageGate.decline')}</button>
        </div>
      </section>
    </main>
  )
}
