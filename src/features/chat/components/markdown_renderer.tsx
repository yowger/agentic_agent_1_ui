import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

type MarkdownRendererProps = {
    content: string
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                h2: ({ children }) => (
                    <h2 className="mb-3 text-xl font-semibold">{children}</h2>
                ),
                h3: ({ children }) => (
                    <h3 className="mb-2 mt-4 text-lg font-semibold">
                        {children}
                    </h3>
                ),
                p: ({ children }) => (
                    <p className="mb-3 leading-7 last:mb-0">{children}</p>
                ),
                ul: ({ children }) => (
                    <ul className="mb-3 list-disc space-y-1 pl-6">
                        {children}
                    </ul>
                ),
                ol: ({ children }) => (
                    <ol className="mb-3 list-decimal space-y-1 pl-6">
                        {children}
                    </ol>
                ),
                li: ({ children }) => <li>{children}</li>,
                strong: ({ children }) => (
                    <strong className="font-semibold">{children}</strong>
                ),
                blockquote: ({ children }) => (
                    <blockquote className="border-l-2 pl-4 italic text-muted-foreground">
                        {children}
                    </blockquote>
                ),
            }}
        >
            {content}
        </ReactMarkdown>
    )
}
