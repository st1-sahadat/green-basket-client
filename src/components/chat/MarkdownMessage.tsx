import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders an assistant reply as GitHub-flavored Markdown.
 * Raw HTML is not enabled, so model output stays safe.
 */
export default function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="space-y-2 wrap-break-word [&_a]:font-medium [&_a]:text-green-700 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-green-300 [&_blockquote]:pl-3 [&_blockquote]:text-gray-600 [&_code]:rounded [&_code]:bg-green-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs [&_del]:line-through [&_h1]:text-base [&_h1]:font-bold [&_h2]:text-base [&_h2]:font-bold [&_h3]:text-sm [&_h3]:font-bold [&_hr]:border-green-200 [&_input]:mr-1.5 [&_input]:accent-green-600 [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:leading-6 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-green-100 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_table]:text-left [&_table]:text-xs [&_td]:border [&_td]:border-green-200 [&_td]:px-3 [&_td]:py-1.5 [&_td]:align-top [&_th]:border [&_th]:border-green-200 [&_th]:bg-green-100 [&_th]:px-3 [&_th]:py-1.5 [&_th]:font-semibold [&_ul]:list-disc [&_ul]:pl-5">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => (
            <div className="overflow-x-auto">
              <table>{children}</table>
            </div>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
