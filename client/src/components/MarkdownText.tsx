/**
 * Simple Markdown-like formatter component
 * Handles basic markdown formatting without external dependencies
 */

import type { ReactNode } from 'react';

interface MarkdownTextProps {
  content: string;
  className?: string;
}

export function MarkdownText({ content, className = '' }: MarkdownTextProps) {
  const formatText = (text: string): ReactNode[] => {
    // Split by code blocks first
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts: ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push(...formatInlineText(text.slice(lastIndex, match.index)));
      }

      // Add code block
      const language = match[1] || 'text';
      const code = match[2];
      parts.push(
        <div key={match.index} className="my-3 rounded-lg bg-gray-950 border border-gray-800 overflow-hidden">
          {language && (
            <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 text-xs text-gray-400 font-mono">
              {language}
            </div>
          )}
          <pre className="p-4 overflow-x-auto">
            <code className="text-sm text-gray-100 font-mono">{code}</code>
          </pre>
        </div>
      );

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(...formatInlineText(text.slice(lastIndex)));
    }

    return parts;
  };

  const formatInlineText = (text: string): ReactNode[] => {
    const lines = text.split('\n');
    const elements: ReactNode[] = [];

    lines.forEach((line, lineIdx) => {
      // Headers
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={`h3-${lineIdx}`} className="text-lg font-bold mt-4 mb-2 text-purple-300">
            {line.slice(4)}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={`h2-${lineIdx}`} className="text-xl font-bold mt-4 mb-2 text-purple-200">
            {line.slice(3)}
          </h2>
        );
      } else if (line.startsWith('# ')) {
        elements.push(
          <h1 key={`h1-${lineIdx}`} className="text-2xl font-bold mt-4 mb-2 text-white">
            {line.slice(2)}
          </h1>
        );
      }
      // Bullet points
      else if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const lineContent = line.trim().slice(2);
        elements.push(
          <div key={`li-${lineIdx}`} className="flex gap-2 my-1">
            <span className="text-purple-400">•</span>
            <span>{formatInlineElements(lineContent)}</span>
          </div>
        );
      }
      // Numbered lists
      else if (/^\d+\.\s/.test(line.trim())) {
        const lineContent = line.trim().replace(/^\d+\.\s/, '');
        const match = line.trim().match(/^\d+/);
        elements.push(
          <div key={`num-${lineIdx}`} className="flex gap-2 my-1">
            <span className="text-purple-400">{match?.[0]}.</span>
            <span>{formatInlineElements(lineContent)}</span>
          </div>
        );
      }
      // Blockquote
      else if (line.trim().startsWith('> ')) {
        elements.push(
          <div key={`quote-${lineIdx}`} className="border-l-4 border-purple-500 pl-4 my-2 italic text-gray-300">
            {line.slice(2)}
          </div>
        );
      }
      // Horizontal rule
      else if (line.trim() === '---' || line.trim() === '***') {
        elements.push(<hr key={`hr-${lineIdx}`} className="my-4 border-gray-700" />);
      }
      // Regular text
      else if (line.trim()) {
        elements.push(
          <p key={`p-${lineIdx}`} className="my-2">
            {formatInlineElements(line)}
          </p>
        );
      }
      // Empty line
      else {
        elements.push(<br key={`br-${lineIdx}`} />);
      }
    });

    return elements;
  };

  const formatInlineElements = (text: string): ReactNode[] => {
    const parts: ReactNode[] = [];

    // Inline code
    const inlineCodeRegex = /`([^`]+)`/g;
    let match;
    let lastIndex = 0;
    let keyCounter = 0;

    while ((match = inlineCodeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(...formatBasicInline(text.slice(lastIndex, match.index), keyCounter));
        keyCounter++;
      }
      parts.push(
        <code
          key={`code-${keyCounter++}`}
          className="px-1.5 py-0.5 rounded bg-gray-800 text-purple-300 text-sm font-mono"
        >
          {match[1]}
        </code>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(...formatBasicInline(text.slice(lastIndex), keyCounter));
    }

    return parts.length > 0 ? parts : [text];
  };

  const formatBasicInline = (text: string, startKey: number): ReactNode[] => {
    const parts: ReactNode[] = [];
    
    // Bold **text**
    const boldRegex = /\*\*([^*]+)\*\*/g;
    // Italic *text*
    const italicRegex = /\*([^*]+)\*/g;
    // Links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;

    let remaining = text;
    let keyCounter = startKey;

    const boldMatches: Array<{ key: string; content: string }> = [];
    const tempText = text.replace(boldRegex, (_, content) => {
      const key = `bold-${keyCounter++}`;
      boldMatches.push({ key, content });
      return `__PLACEHOLDER_${key}__`;
    });

    remaining = tempText;
    keyCounter = startKey + boldMatches.length;

    const italicMatches: Array<{ key: string; content: string }> = [];
    const tempText2 = remaining.replace(italicRegex, (_, content) => {
      if (content.includes('**')) return _; // Skip if inside bold
      const key = `italic-${keyCounter++}`;
      italicMatches.push({ key, content });
      return `__PLACEHOLDER_${key}__`;
    });

    remaining = tempText2;
    keyCounter += italicMatches.length;

    const linkMatches: Array<{ key: string; linkText: string; url: string }> = [];
    remaining = remaining.replace(linkRegex, (_, linkText, url) => {
      const key = `link-${keyCounter++}`;
      linkMatches.push({ key, linkText, url });
      return `__PLACEHOLDER_${key}__`;
    });

    // Rebuild with actual elements
    const allParts: Map<string, ReactNode> = new Map();

    boldMatches.forEach(({ key, content }) => {
      allParts.set(key, <strong key={key} className="font-bold text-white">{content}</strong>);
    });

    italicMatches.forEach(({ key, content }) => {
      allParts.set(key, <em key={key} className="italic">{content}</em>);
    });

    linkMatches.forEach(({ key, linkText, url }) => {
      allParts.set(
        key,
        <a
          key={key}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-purple-400 hover:text-purple-300 underline"
        >
          {linkText}
        </a>
      );
    });

    // Replace placeholders
    const placeholderRegex = /__PLACEHOLDER_([^_]+)__/g;
    let lastIdx = 0;
    let placeholderMatch: RegExpExecArray | null = null;

    while ((placeholderMatch = placeholderRegex.exec(remaining)) !== null) {
      if (placeholderMatch.index > lastIdx) {
        parts.push(remaining.slice(lastIdx, placeholderMatch.index));
      }
      const element = allParts.get(placeholderMatch[1]);
      if (element) parts.push(element);
      lastIdx = placeholderMatch.index + placeholderMatch[0].length;
    }

    if (lastIdx < remaining.length) {
      parts.push(remaining.slice(lastIdx));
    }

    return parts.length > 0 ? parts : [text];
  };

  return <div className={`prose prose-invert max-w-none ${className}`}>{formatText(content)}</div>;
}
