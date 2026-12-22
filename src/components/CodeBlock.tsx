import React from 'react';

const CS_KEYWORDS = new Set([
  'public', 'private', 'protected', 'internal', 'static', 'readonly', 'sealed',
  'abstract', 'virtual', 'override', 'new', 'class', 'struct', 'record', 'interface',
  'void', 'int', 'string', 'decimal', 'bool', 'byte', 'object', 'var', 'dynamic',
  'return', 'if', 'else', 'for', 'foreach', 'in', 'out', 'ref', 'where', 'using',
  'async', 'await', 'try', 'catch', 'finally', 'lock', 'switch', 'with', 'is', 'null',
  'true', 'false', 'default', 'event', 'partial', 'this', 'base', 'params',
]);

function tokenizeCSharpLine(line: string): React.ReactNode[] {
  // Handle single-line comments cleanly first
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens: React.ReactNode[] = [];
  const regex = /(\$?"(?:[^"\\]|\\.)*"|\b\d+(?:_\d+)*m?\b|\b[A-Za-z_]\w*\b)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let k = 0;

  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(
        <span key={`p-${k++}`} className="text-slate-300">
          {codePart.slice(lastIdx, match.index)}
        </span>
      );
    }
    const word = match[0];
    if (word.startsWith('"') || word.startsWith('$"')) {
      tokens.push(
        <span key={`s-${k++}`} className="text-amber-300">
          {word}
        </span>
      );
    } else if (/^\d/.test(word)) {
      tokens.push(
        <span key={`n-${k++}`} className="text-emerald-300">
          {word}
        </span>
      );
    } else if (CS_KEYWORDS.has(word)) {
      tokens.push(
        <span key={`kw-${k++}`} className="text-purple-400 font-semibold">
          {word}
        </span>
      );
    } else if (/^[A-Z]/.test(word)) {
      tokens.push(
        <span key={`t-${k++}`} className="text-cyan-300">
          {word}
        </span>
      );
    } else {
      tokens.push(
        <span key={`id-${k++}`} className="text-slate-100">
          {word}
        </span>
      );
    }
    lastIdx = regex.lastIndex;
  }

  if (lastIdx < codePart.length) {
    tokens.push(
      <span key={`tail-${k++}`} className="text-slate-300">
        {codePart.slice(lastIdx)}
      </span>
    );
  }

  if (commentPart) {
    tokens.push(
      <span key="cmt" className="text-slate-500 italic">
        {commentPart}
      </span>
    );
  }

  return tokens;
}

interface CodeBlockProps {
  code: string;
  activeLines?: number[]; // 1-based line numbers
  selectableLines?: boolean;
  selectedLineIndex?: number | null; // 0-based
  onSelectLine?: (lineIndex: number) => void;
  highlightBugIndex?: number | null;
  comfortable?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  activeLines = [],
  selectableLines = false,
  selectedLineIndex = null,
  onSelectLine,
  highlightBugIndex = null,
  comfortable = false,
}) => {
  const lines = code.split('\n');
  const activeSet = new Set(activeLines);

  return (
    <div
      className={`rounded-xl bg-[#070C1A] border border-slate-800/90 overflow-x-auto font-mono leading-relaxed ${
        comfortable ? 'text-[13px]' : 'text-[12px]'
      }`}
    >
      <div className="py-2.5 min-w-max">
        {lines.map((line, idx) => {
          const lineNum = idx + 1;
          const isActive = activeSet.has(lineNum);
          const isSelected = selectedLineIndex === idx;
          const isBugSolved = highlightBugIndex === idx;

          return (
            <div
              key={idx}
              onClick={() => selectableLines && onSelectLine?.(idx)}
              className={`flex items-start px-3 transition-colors ${
                comfortable ? 'py-1' : 'py-0.5'
              } ${
                selectableLines ? 'cursor-pointer hover:bg-purple-500/15' : ''
              } ${
                isBugSolved
                  ? 'bg-emerald-500/20 border-l-2 border-emerald-400'
                  : isSelected
                    ? 'bg-rose-500/20 border-l-2 border-rose-400'
                    : isActive
                      ? 'bg-cyan-500/15 border-l-2 border-cyan-400'
                      : 'border-l-2 border-transparent'
              }`}
            >
              <span className="w-6 shrink-0 select-none text-slate-600 text-right pr-3">
                {lineNum}
              </span>
              <span className="whitespace-pre">{tokenizeCSharpLine(line)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
