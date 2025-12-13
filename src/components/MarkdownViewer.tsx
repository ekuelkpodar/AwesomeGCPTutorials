"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy } from "lucide-react";

interface Props {
  content: string;
}

export const MarkdownViewer: React.FC<Props> = ({ content }) => {
  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
  };

  return (
    <div className="prose prose-slate max-w-none dark:prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || "");
            const codeString = String(children).replace(/\n$/, "");
            if (inline) {
              return (
                <code className="rounded bg-slate-100 px-1 text-sm dark:bg-slate-800" {...props}>
                  {children}
                </code>
              );
            }
            return (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => handleCopy(codeString)}
                  className="absolute right-2 top-2 flex items-center gap-2 rounded-md bg-white/80 px-2 py-1 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-white dark:bg-slate-900/80 dark:text-slate-200 dark:ring-slate-700"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </button>
                <SyntaxHighlighter
                  PreTag="div"
                  language={match ? match[1] : undefined}
                  style={oneDark}
                  wrapLines
                  wrapLongLines
                  customStyle={{ borderRadius: 12, paddingTop: 16 }}
                >
                  {codeString}
                </SyntaxHighlighter>
              </div>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownViewer;
