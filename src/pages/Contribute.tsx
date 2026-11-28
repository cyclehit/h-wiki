import MarkdownPage from '../components/MarkdownPage'
import { useTranslation } from 'react-i18next'

export default function Contribute() {
  const { t } = useTranslation()
  return (
    <div className="page">
      <span className="eyebrow">{t('common.community')}</span>
      <MarkdownPage path="contribute" />
    </div>
  )
}
