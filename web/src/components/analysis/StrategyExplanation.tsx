
"use client";

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

interface StrategyExplanationProps {
    explanation: string;
}

const markdownComponents: Components = {
    h1: ({ children }) => (
        <h1 className="mb-5 text-2xl font-bold tracking-tight text-white">
            {children}
        </h1>
    ),

    h2: ({ children }) => (
        <h2 className="mb-3 mt-8 border-b border-zinc-700/70 pb-3 text-lg font-bold text-white first:mt-0">
            {children}
        </h2>
    ),

    h3: ({ children }) => (
        <h3 className="mb-2 mt-5 text-base font-semibold text-white">
            {children}
        </h3>
    ),

    p: ({ children }) => (
        <p className="mb-4 text-sm leading-7 text-zinc-300">
            {children}
        </p>
    ),

    strong: ({ children }) => (
        <strong className="font-semibold text-white">
            {children}
        </strong>
    ),

    em: ({ children }) => (
        <em className="text-zinc-400">
            {children}
        </em>
    ),

    ul: ({ children }) => (
        <ul className="mb-5 ml-5 list-disc space-y-2 text-sm leading-7 text-zinc-300 marker:text-indigo-400">
            {children}
        </ul>
    ),

    ol: ({ children }) => (
        <ol className="mb-5 ml-5 list-decimal space-y-2 text-sm leading-7 text-zinc-300 marker:font-semibold marker:text-indigo-400">
            {children}
        </ol>
    ),

    li: ({ children }) => (
        <li className="pl-1">{children}</li>
    ),

    blockquote: ({ children }) => (
        <blockquote className="my-5 rounded-r-lg border-l-4 border-indigo-500 bg-indigo-500/10 px-4 py-3 text-sm text-zinc-300">
            {children}
        </blockquote>
    ),

    hr: () => (
        <hr className="my-7 border-zinc-800" />
    ),

    table: ({ children }) => (
        <div className="my-5 overflow-x-auto rounded-xl border border-zinc-700/70">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                {children}
            </table>
        </div>
    ),

    thead: ({ children }) => (
        <thead className="bg-zinc-800/80 text-zinc-200">
            {children}
        </thead>
    ),

    tbody: ({ children }) => (
        <tbody className="divide-y divide-zinc-800">
            {children}
        </tbody>
    ),

    tr: ({ children }) => (
        <tr className="transition-colors hover:bg-zinc-800/40">
            {children}
        </tr>
    ),

    th: ({ children }) => (
        <th className="whitespace-nowrap px-4 py-3 font-semibold">
            {children}
        </th>
    ),

    td: ({ children }) => (
        <td className="px-4 py-3 leading-6 text-zinc-300">
            {children}
        </td>
    ),

    code: ({ children }) => (
        <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs text-indigo-300">
            {children}
        </code>
    ),
};

export default function StrategyExplanation({
    explanation,
}: StrategyExplanationProps) {
    return (
        <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70 shadow-xl mt-4">
            <div className="flex items-center gap-3 border-b border-zinc-800 bg-zinc-800/30 px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                    <span className="text-xl">✦</span>
                </div>

                <div>
                    <h2 className="font-semibold text-white">
                        AI Strategy Explanation
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-400">
                        Beginner-friendly analysis of your strategy
                    </p>
                </div>
            </div>

            <div className="px-5 py-6 sm:px-7">
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={markdownComponents}
                >
                    {explanation}
                </ReactMarkdown>
            </div>

            <div className="border-t border-zinc-800 bg-zinc-800/20 px-5 py-4">
                <p className="text-xs leading-6 text-zinc-500">
                    AI-generated educational explanation based on the
                    supplied strategy analysis. This is not investment advice.
                </p>
            </div>
        </div>
    );
}