import { useTranslation } from 'react-i18next'
import { Trophy } from 'lucide-react'
import { useGame } from '../hooks/useGame'
import type { TierCategory } from '../types'

export default function TierSummary({ id, type }: { id: string; type: 'character' | 'remembrance' }) {
  const { t } = useTranslation()
  const { tierList } = useGame()
  const categories: TierCategory[] = type === 'character' ? ['pvp', 'pve'] : ['remembrances']

  return (
    <section className="tier-summary" aria-label={t('game.tier')}>
      <strong><Trophy size={16} aria-hidden="true" />{t('game.tier')}</strong>
      {categories.map((category) => {
        const rank = tierList[category]
          .flatMap(({ ranks }) => Object.entries(ranks))
          .find(([, ids]) => ids.includes(id))?.[0]

        return (
          <span className="tier-summary-item" key={category}>
            <span>{t(`common.${category}`)}</span>
            <span className={`tier-summary-rank${rank ? ` rank-${rank.toLowerCase()}` : ''}`}>
              {rank ?? t('common.unranked')}
            </span>
          </span>
        )
      })}
    </section>
  )
}
