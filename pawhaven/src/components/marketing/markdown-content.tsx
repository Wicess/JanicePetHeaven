import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function MarkdownContent({ source }: { source: string }) {
  return (
    <div className="flex flex-col gap-5 leading-relaxed text-ink">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // The page already has its <h1> (the post title); a "#" in the
          // body becomes a section heading so there is only ever one.
          h1: ({ children }) => (
            <h2 className="mt-8 font-display text-4xl leading-tight tracking-tight md:text-5xl">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 font-display text-3xl leading-tight tracking-tight md:text-4xl">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-8 font-display text-2xl leading-tight tracking-tight md:text-3xl">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-lg leading-relaxed text-ink">{children}</p>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-terracotta-dark underline-offset-4 hover:underline"
              target={href?.startsWith("http") ? "_blank" : undefined}
              rel={
                href?.startsWith("http") ? "noopener noreferrer" : undefined
              }
            >
              {children}
            </a>
          ),
          ul: ({ children }) => (
            <ul className="ml-6 flex list-disc flex-col gap-2 text-lg">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="ml-6 flex list-decimal flex-col gap-2 text-lg">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-terracotta/40 bg-cream-50 px-6 py-4 italic text-ink-soft">
              {children}
            </blockquote>
          ),
          code: ({ children, className }) => {
            const isBlock = className?.startsWith("language-");
            if (isBlock) {
              return (
                <pre className="overflow-x-auto rounded-2xl bg-ink p-5 text-sm text-cream-50">
                  <code>{children}</code>
                </pre>
              );
            }
            return (
              <code className="rounded bg-cream-200 px-1.5 py-0.5 font-mono text-[0.9em] text-ink">
                {children}
              </code>
            );
          },
          hr: () => <hr className="my-2 border-ink/10" />,
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-ink/15 py-2 pr-4 font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-ink/10 py-2 pr-4">{children}</td>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
