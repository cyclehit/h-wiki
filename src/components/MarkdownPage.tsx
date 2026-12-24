import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { useTranslation } from 'react-i18next'
import { useGame } from '../hooks/useGame'

export default function MarkdownPage({ path }: { path: string }) {
  const [content, setContent] = useState('')
  const { i18n } = useTranslation()
  const game = useGame()

  useEffect(() => {
    const loadContent = async () => {
      const language = i18n.resolvedLanguage ?? 'en'
      const fetchMarkdown = async (locale: string) => {
        const response = await fetch(`${import.meta.env.BASE_URL}${game.id}/content/${locale}/${path}.md`)
        if (!response.ok) return null
        return response.text()
      }

      try {
        const translatedContent = await fetchMarkdown(language)
        const fallbackContent = translatedContent ?? (language !== 'en' ? await fetchMarkdown('en') : null)
        if (fallbackContent === null) throw new Error(`Markdown file not found: ${path}`)
        setContent(fallbackContent)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown Markdown loading error'
        setContent(`# Content unavailable\n\n${message}`)
      }
    }

    void loadContent()
  }, [game.id, i18n.resolvedLanguage, path])

  return (
    <article className="markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </article>
  )
}
