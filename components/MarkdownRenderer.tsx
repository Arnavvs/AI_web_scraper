import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownRendererProps {
  content: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <div className="prose prose-invert prose-sm max-w-none text-slate-300">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({node, ...props}) => <a {...props} className="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer" />,
          code: ({node, className, children, ...props}) => {
             // Cast children to check if it's a string, though in this context it usually is for inline code
            const isInline = !String(children).includes('\n');
            return isInline ? (
              <code className="bg-slate-700 px-1 py-0.5 rounded text-xs font-mono text-yellow-300" {...props}>
                {children}
              </code>
            ) : (
              <div className="relative group my-4">
                <div className="absolute top-0 right-0 bg-slate-700 text-xs px-2 py-1 rounded-bl text-slate-400">Code</div>
                <code className="block bg-slate-900 p-4 rounded-lg overflow-x-auto text-sm font-mono border border-slate-700" {...props}>
                  {children}
                </code>
              </div>
            );
          },
          ul: ({node, ...props}) => <ul className="list-disc list-outside ml-5 space-y-1" {...props} />,
          ol: ({node, ...props}) => <ol className="list-decimal list-outside ml-5 space-y-1" {...props} />,
          h1: ({node, ...props}) => <h1 className="text-xl font-bold text-white mt-6 mb-2 border-b border-slate-700 pb-2" {...props} />,
          h2: ({node, ...props}) => <h2 className="text-lg font-bold text-white mt-5 mb-2" {...props} />,
          h3: ({node, ...props}) => <h3 className="text-md font-semibold text-slate-200 mt-4 mb-2" {...props} />,
          p: ({node, ...props}) => <p className="mb-3 leading-relaxed" {...props} />,
          blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-blue-500 pl-4 italic text-slate-400 my-4" {...props} />,
          table: ({node, ...props}) => <div className="overflow-x-auto my-4"><table className="min-w-full divide-y divide-slate-700 border border-slate-700" {...props} /></div>,
          th: ({node, ...props}) => <th className="bg-slate-800 px-3 py-2 text-left text-xs font-medium text-slate-300 uppercase tracking-wider" {...props} />,
          td: ({node, ...props}) => <td className="px-3 py-2 whitespace-nowrap text-sm text-slate-400 border-t border-slate-700" {...props} />,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};