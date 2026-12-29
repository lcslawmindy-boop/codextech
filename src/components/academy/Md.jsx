import ReactMarkdown from "react-markdown";

const parts = {
  p: ({ children }) => <p className="mb-4 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-2">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-2">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold text-academy-ink">{children}</strong>,
  h1: ({ children }) => <h3 className="font-academyhead text-xl mt-6 mb-2">{children}</h3>,
  h2: ({ children }) => <h3 className="font-academyhead text-xl mt-6 mb-2">{children}</h3>,
  h3: ({ children }) => <h3 className="font-academyhead text-xl mt-6 mb-2">{children}</h3>,
  a: ({ href, children }) => <a href={href} className="text-academy-teal underline underline-offset-4">{children}</a>,
  pre: ({ children }) => <pre className="mb-4 px-4 py-3 overflow-x-auto bg-academy-panel border-y border-academy-line text-academy-gold text-base font-mono">{children}</pre>,
};

export default function Md({ children }) {
  // Citation markers such as [1] jump to the numbered source below the lesson.
  const linked = (children || "").replace(/\[(\d+)\](?!\()/g, "[\\[$1\\]](#source-$1)");
  return <div className="max-w-[68ch] text-academy-ink/90"><ReactMarkdown components={parts}>{linked}</ReactMarkdown></div>;
}