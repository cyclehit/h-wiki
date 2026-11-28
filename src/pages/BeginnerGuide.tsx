import MarkdownPage from '../components/MarkdownPage'
import { useTranslation } from 'react-i18next'

export default function BeginnerGuide() {
  const { t } = useTranslation()
  return (
    <div className="page">
      <span className="eyebrow">{t('common.zoneNova')}</span>
      <MarkdownPage path="guides/beginner" />
    </div>
  )
}
