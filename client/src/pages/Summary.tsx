import { Card, Spin } from 'antd'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { apiGetSummary } from '../api/http'
import './Summary.css'

function normalizeStaticSrc(src: string) {
  const trimmed = src.replace(/^\.\/+/, '').replace(/^\//, '')
  if (trimmed.startsWith('assets/')) return `/api/static/${trimmed}`
  // 兜底：如果是相对路径（如 assets/xxx.png），也走静态代理
  if (!/^https?:\/\//i.test(src)) return `/api/static/${trimmed}`
  return src
}

export default function Summary() {
  const [loading, setLoading] = useState(true)
  const [content, setContent] = useState<string>('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const res = await apiGetSummary()
        if (res.code === 0 && mounted) setContent(res.data.content)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  if (loading) return <Spin />

  return (
    <Card title="学习总结" bodyStyle={{ padding: 24 }}>
      <div className="summary-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            img: ({ src, alt }) => (
              <img
                alt={alt}
                src={normalizeStaticSrc(String(src))}
                style={{ maxWidth: '100%', height: 'auto' }}
                loading="lazy"
              />
            ),
            a: ({ href, children }) => (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
            blockquote: ({ children }) => <blockquote>{children}</blockquote>,
            code(props) {
              const { children, className } = props as {
                children: ReactNode
                className?: string
              }
              const text = String(children ?? '')

              const isBlock = Boolean(className && className.startsWith('language-')) || text.includes('\n')
              if (isBlock) {
                return (
                  <pre>
                    <code className={className}>{children}</code>
                  </pre>
                )
              }

              return <code className={className}>{children}</code>
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </Card>
  )
}

