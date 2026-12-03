import React, { useState } from 'react';
import { ExternalLink, Copy, Check, Lightbulb, Sparkles, Terminal } from 'lucide-react';

function getCleanDomain(url) {
  try {
    const normalized = url.startsWith('http') ? url : `https://${url}`;
    const parts = new URL(normalized).hostname.replace(/^www\./, '').split('.');
    return parts.length > 2 ? parts.slice(-2).join('.') : parts.join('.');
  } catch {
    return '';
  }
}

function renderInlineContent(text) {
  if (!text) return null;

  const tokenRegex = /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s|<]+|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 underline decoration-cyan-500/40 underline-offset-4 font-bold transition-colors mx-0.5"
        >
          <span>{label}</span>
          <ExternalLink className="shrink-0" size={13} />
        </a>
      );
    }

    if (/^https?:\/\/[^\s|<]+$/.test(part)) {
      const cleanUrl = part.replace(/[.,،؛:!?)]+$/, '');
      const domain = getCleanDomain(cleanUrl);
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 mx-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-mono transition-all align-middle"
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
              alt=""
              className="w-3.5 h-3.5 rounded-sm"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          )}
          <span>{domain || cleanUrl}</span>
          <ExternalLink size={11} />
        </a>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="text-white font-extrabold">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className="px-2 py-0.5 mx-1 rounded-md bg-slate-900 border border-slate-700/80 text-emerald-300 font-mono text-xs"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isSeparatorRow(line) {
  const cells = splitTableRow(line);
  return cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseBodyBlocks(bodyText) {
  if (!bodyText) return [];
  const lines = String(bodyText).split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'code';
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i++;
      }
      blocks.push({
        type: 'codeblock',
        lang,
        code: codeLines.join('\n')
      });
      continue;
    }

    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isSeparatorRow(lines[i + 1])
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        const rowCells = splitTableRow(lines[i]);
        if (rowCells.some((c) => c.length > 0)) {
          rows.push(rowCells);
        }
        i++;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    if (/^#{2,4}\s+/.test(trimmed)) {
      blocks.push({
        type: 'subheading',
        text: trimmed.replace(/^#{2,4}\s+/, '')
      });
      i++;
      continue;
    }

    if (/^(\*|-|•)\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^(\*|-|•)\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(\*|-|•)\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    if (/^\d+[.)\-]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+[.)\-]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)\-]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !/^(\*|-|•)\s+/.test(lines[i].trim()) &&
      !/^\d+[.)\-]\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join('\n') });
    }
  }

  return blocks;
}

function TableCellContent({ cell, headerText, colIdx }) {
  const cleanCell = String(cell || '').trim();
  const cleanHeader = String(headerText || '');

  const mdLink = cleanCell.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  const rawUrl = cleanCell.match(/(https?:\/\/[^\s|]+)/);

  if (mdLink || rawUrl) {
    const href = mdLink ? mdLink[2] : rawUrl[1];
    const domain = getCleanDomain(href);
    const label = mdLink ? mdLink[1] : (domain || 'الرابط الرسمي');

    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border border-cyan-500/30 text-xs font-black transition-all shadow-sm whitespace-nowrap"
      >
        {domain && (
          <img
            src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
            alt=""
            className="w-4 h-4 rounded-sm bg-white/90 p-0.5"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}
        <span>{label}</span>
        <ExternalLink size={13} />
      </a>
    );
  }

  if (colIdx === 0) {
    return <span className="font-extrabold text-white">{renderInlineContent(cleanCell)}</span>;
  }

  if (cleanHeader.includes('❌') || cleanCell.includes('❌')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs sm:text-sm font-semibold">
        {renderInlineContent(cleanCell)}
      </span>
    );
  }

  if (cleanHeader.includes('🟡') || cleanCell.includes('🟡')) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs sm:text-sm font-semibold">
        {renderInlineContent(cleanCell)}
      </span>
    );
  }

  if (
    cleanHeader.includes('✅') ||
    cleanHeader.includes('🟢') ||
    cleanCell.includes('✅') ||
    cleanCell.includes('🟢')
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-black shadow-sm">
        {renderInlineContent(cleanCell)}
      </span>
    );
  }

  return <span className="text-slate-200">{renderInlineContent(cleanCell)}</span>;
}

function TerminalCodeBox({ code, label = 'Production Code' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-2xl overflow-hidden border border-slate-700/90 bg-[#030712] shadow-xl" dir="ltr">
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/95 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          <span className="text-[11px] font-mono text-cyan-300 ml-2 flex items-center gap-1.5 uppercase">
            <Terminal size={12} /> {label}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-bold text-slate-300 hover:text-cyan-400 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? <><Check size={13} className="text-emerald-400" /> Copied</> : <><Copy size={13} /> Copy Code</>}
        </button>
      </div>
      <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto custom-scrollbar leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const RichArticleRenderer = ({ section }) => {
  if (!section || typeof section !== 'object') return null;

  const blocks = parseBodyBlocks(section.body);

  return (
    <div className="space-y-5 text-slate-300 text-base sm:text-lg leading-[2.05] font-medium">
      {blocks.map((block, bIdx) => {
        if (block.type === 'codeblock') {
          return <TerminalCodeBox key={bIdx} code={block.code} label={block.lang} />;
        }

        if (block.type === 'table') {
          return (
            <div
              key={bIdx}
              className="my-7 overflow-hidden rounded-2xl border border-slate-700/80 bg-[#070d19] shadow-[0_10px_35px_rgba(0,0,0,0.45)]"
            >
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-black text-amber-400 flex items-center gap-1.5 tracking-wide">
                  <Sparkles size={13} /> مصفوفة الهندسة والتنفيذ المعماري
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {block.rows.length} صفوف
                </span>
              </div>
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr className="bg-slate-900/70 border-b border-slate-800">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="py-3.5 px-4 text-xs sm:text-sm font-black text-slate-200 whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-sm">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-900/50 transition-colors">
                        {block.headers.map((header, cIdx) => (
                          <td key={cIdx} className="py-3.5 px-4 align-middle">
                            <TableCellContent
                              cell={row[cIdx] || ''}
                              headerText={header}
                              colIdx={cIdx}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        }

        if (block.type === 'subheading') {
          return (
            <h3
              key={bIdx}
              className="text-lg sm:text-xl font-black text-white pt-4 flex items-center gap-2.5 border-t border-slate-800/50"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
              <span>{renderInlineContent(block.text)}</span>
            </h3>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="space-y-3 pr-2">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-400/80 mt-3 shrink-0" />
                  <span className="flex-1 leading-[1.95]">{renderInlineContent(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ol') {
          return (
            <ol key={bIdx} className="space-y-3 pr-1">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-black flex items-center justify-center mt-1.5 shrink-0 font-mono">
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-[1.95]">{renderInlineContent(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx} className="whitespace-pre-line text-slate-300 leading-[2.05]">
            {renderInlineContent(block.text)}
          </p>
        );
      })}

      {section.codeSnippet && section.codeSnippet.trim() && (
        <TerminalCodeBox code={section.codeSnippet} label={section.snippetLanguage || 'Production Implementation'} />
      )}

      {section.callout && section.callout.trim() && (
        <div className="my-6 bg-amber-500/10 border-r-4 border-amber-400 rounded-2xl p-4 sm:p-5 flex items-start gap-3">
          <Lightbulb size={20} className="text-amber-400 shrink-0 mt-1" />
          <div className="text-sm sm:text-base text-amber-100 font-bold leading-relaxed">
            {renderInlineContent(section.callout)}
          </div>
        </div>
      )}
    </div>
  );
};

export default RichArticleRenderer;