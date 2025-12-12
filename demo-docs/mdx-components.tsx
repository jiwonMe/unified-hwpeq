import type { MDXComponents } from "mdx/types";
import type { HTMLAttributes, ReactNode } from "react";
import { CodeBlock } from "@/components/CodeBlock";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="text-4xl font-bold mb-6 mt-8 tracking-tight">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-2xl font-semibold mb-4 mt-8 pb-2 border-b border-border">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-xl font-medium mb-3 mt-6">
        {children}
      </h3>
    ),
    p: ({ children }) => (
      <p className="mb-4 text-muted-foreground leading-relaxed">
        {children}
      </p>
    ),
    code: ({ children, className }: { children?: ReactNode; className?: string }) => {
      // Inline code (no className)
      if (!className) {
        return (
          <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-primary">
            {children}
          </code>
        );
      }
      // Code block inside pre - just return as is
      return (
        <code className={className}>
          {children}
        </code>
      );
    },
    pre: ({ children }: HTMLAttributes<HTMLPreElement>) => {
      // Extract the code element's props
      const codeElement = children as React.ReactElement<{ children?: string; className?: string }>;
      if (codeElement?.props) {
        const { children: code, className } = codeElement.props;
        if (typeof code === "string") {
          return <CodeBlock className={className}>{code}</CodeBlock>;
        }
      }
      // Fallback for non-code pre blocks
      return (
        <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg overflow-x-auto mb-4 text-sm border border-zinc-800">
          {children}
        </pre>
      );
    },
    table: ({ children }) => (
      <div className="overflow-x-auto mb-4 rounded-lg border border-border">
        <table className="min-w-full">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th className="px-4 py-3 bg-muted/50 text-left font-semibold text-sm border-b border-border">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-4 py-3 border-b border-border text-muted-foreground">
        {children}
      </td>
    ),
    ul: ({ children }) => (
      <ul className="list-disc list-inside mb-4 space-y-2 text-muted-foreground">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal list-inside mb-4 space-y-2 text-muted-foreground">
        {children}
      </ol>
    ),
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-primary/50 pl-4 py-2 mb-4 bg-muted/30 rounded-r-lg text-muted-foreground italic">
        {children}
      </blockquote>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        className="text-primary hover:underline font-medium"
        target={href?.startsWith("http") ? "_blank" : undefined}
        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    ),
    ...components,
  };
}
