import React, { useState } from 'react';
import { ExternalLink, Copy, Check, Lightbulb, Sparkles, Terminal, Quote } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

function isSafeHttpUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /[\u0000-\u001f\\]/.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) return false;
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getCleanDomain(url) {
  try {
    const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const host = new URL(normalized).hostname.replace(/^www\./i, '').toLowerCase();
    return /^[a-z0-9.-]+$/.test(host) ? host : '';
  } catch {
    return '';
  }
}

function renderInlineContent(text, isLight = false) {
  if (!text) return null;

  const tokenRegex =
    /(\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s|<]+|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const mdLinkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (mdLinkMatch) {
      const [, label, href] = mdLinkMatch;
      if (!isSafeHttpUrl(href)) {
        return <React.Fragment key={idx}>{label}</React.Fragment>;
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1 underline underline-offset-4 font-bold transition-colors mx-0.5 ${
            isLight
              ? 'text-cyan-700 hover:text-cyan-900 decoration-cyan-600/40'
              : 'text-cyan-400 hover:text-cyan-300 decoration-cyan-500/40'
          }`}
        >
          <span>{label}</span>
          <ExternalLink className="shrink-0" size={13} />
        </a>
      );
    }

    if (/^https?:\/\/[^\s|<]+$/.test(part)) {
      const cleanUrl = part.replace(/[.,،؛:!?)]+$/, '');
      if (!isSafeHttpUrl(cleanUrl)) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      const domain = getCleanDomain(cleanUrl);
      return (
        <a
          key={idx}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 mx-1 rounded-lg border text-xs font-mono transition-all align-middle ${
            isLight
              ? 'bg-cyan-50 hover:bg-cyan-100 border-cyan-300 text-cyan-800 shadow-xs'
              : 'bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 text-cyan-300'
          }`}
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
              alt=""
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-3.5 h-3.5 rounded-sm"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span>{domain || cleanUrl}</span>
          <ExternalLink size={11} />
        </a>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className={`font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em
          key={idx}
          className={`italic font-semibold ${isLight ? 'text-slate-800' : 'text-slate-200'}`}
        >
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          dir="ltr"
          className={`px-2 py-0.5 mx-1 rounded-md border font-mono text-xs ${
            isLight
              ? 'bg-slate-100 border-slate-300 text-emerald-800 font-semibold'
              : 'bg-slate-900 border-slate-700/80 text-emerald-300'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function splitTableRow(line) {
  const placeholder = '__XERIV_ESCAPED_PIPE__';
  return line
    .trim()
    .replace(/\\\|/g, placeholder)
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.replace(new RegExp(placeholder, 'g'), '|').trim());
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

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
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

    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'blockquote', text: quoteLines.join('\n') });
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
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim()) &&
      !(lines[i].trim().includes('|') && i + 1 < lines.length && isSeparatorRow(lines[i + 1])) &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !/^>\s?/.test(lines[i].trim()) &&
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

function TableCellContent({ cell, headerText, colIdx, isLight = false }) {
  const cleanCell = String(cell || '').trim();
  const cleanHeader = String(headerText || '');

  if (!cleanCell) {
    return <span className={isLight ? 'text-slate-400' : 'text-slate-600'}>—</span>;
  }

  const mdLink = cleanCell.match(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/);
  const rawUrl = cleanCell.match(/(https?:\/\/[^\s|]+)/);

  if (mdLink || rawUrl) {
    const href = mdLink ? mdLink[2] : rawUrl[1].replace(/[.,،؛:!?)]+$/, '');
    if (isSafeHttpUrl(href)) {
      const domain = getCleanDomain(href);
      const label = mdLink ? mdLink[1] : domain || 'الرابط الرسمي';

      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-black transition-all shadow-sm whitespace-nowrap ${
            isLight
              ? 'bg-cyan-50 hover:bg-cyan-600 text-cyan-800 hover:text-white border-cyan-300'
              : 'bg-cyan-500/15 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 border-cyan-500/30'
          }`}
        >
          {domain && (
            <img
              src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
              alt=""
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-4 h-4 rounded-sm bg-white p-0.5"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          <span>{label}</span>
          <ExternalLink size={13} />
        </a>
      );
    }
  }

  if (colIdx === 0) {
    return (
      <span className={`font-extrabold ${isLight ? 'text-slate-950' : 'text-white'}`}>
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  if (cleanHeader.includes('❌') || cleanCell.includes('❌')) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-semibold ${
          isLight
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  if (cleanHeader.includes('🟡') || cleanCell.includes('🟡') || cleanCell.includes('⚠️')) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-semibold ${
          isLight
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-amber-500/10 border-amber-500/20 text-amber-200'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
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
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs sm:text-sm font-black shadow-xs ${
          isLight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
        }`}
      >
        {renderInlineContent(cleanCell, isLight)}
      </span>
    );
  }

  return (
    <span className={isLight ? 'text-slate-700' : 'text-slate-200'}>
      {renderInlineContent(cleanCell, isLight)}
    </span>
  );
}

function TerminalCodeBox({ code, label = 'Production Code' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = code;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        try {
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
        } finally {
          document.body.removeChild(textArea);
        }
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const lineCount = String(code || '').split('\n').length;

  return (
    <div
      className="xeriv-terminal xeriv-preserve-dark my-6 rounded-2xl overflow-hidden border border-slate-800 bg-[#050914] shadow-[0_14px_38px_rgba(2,6,23,0.45)]"
      dir="ltr"
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#0b1120] border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500/85" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/85" />
          <span className="text-[11px] font-mono text-cyan-300 ml-2 flex items-center gap-1.5 uppercase">
            <Terminal size={12} /> {label}
          </span>
          <span className="hidden sm:inline-block text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="text-xs font-bold text-slate-300 hover:text-cyan-400 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" /> Copied
            </>
          ) : (
            <>
              <Copy size={13} /> Copy Code
            </>
          )}
        </button>
      </div>
      <pre className="p-4 sm:p-5 text-xs sm:text-sm font-mono text-emerald-300 overflow-x-auto custom-scrollbar leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

const RichArticleRenderer = ({ section }) => {
  const themeContext = useTheme();
  const isLight = themeContext?.theme === 'light';

  if (!section || typeof section !== 'object') return null;

  const blocks = parseBodyBlocks(section.body);

  return (
    <div
      className={`space-y-5 text-base sm:text-lg leading-[2.05] font-medium ${
        isLight ? 'text-slate-700' : 'text-slate-300'
      }`}
    >
      {blocks.map((block, bIdx) => {
        if (block.type === 'codeblock') {
          return <TerminalCodeBox key={bIdx} code={block.code} label={block.lang} />;
        }

        if (block.type === 'hr') {
          return (
            <hr
              key={bIdx}
              className={`my-8 border-t ${
                isLight ? 'border-slate-200' : 'border-slate-800/80'
              }`}
            />
          );
        }

        if (block.type === 'blockquote') {
          return (
            <blockquote
              key={bIdx}
              className={`my-6 border-r-4 rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
                isLight
                  ? 'bg-cyan-50/70 border-cyan-600 text-slate-800'
                  : 'bg-cyan-500/10 border-cyan-400 text-slate-200'
              }`}
            >
              <Quote
                size={18}
                className={`shrink-0 mt-1.5 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}
              />
              <div className="whitespace-pre-line leading-relaxed font-semibold">
                {renderInlineContent(block.text, isLight)}
              </div>
            </blockquote>
          );
        }

        if (block.type === 'table') {
          return (
            <div
              key={bIdx}
              className={`my-7 overflow-hidden rounded-2xl border transition-colors ${
                isLight
                  ? 'border-slate-200 bg-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]'
                  : 'border-slate-700/80 bg-[#070d19] shadow-[0_10px_35px_rgba(0,0,0,0.45)]'
              }`}
            >
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between ${
                  isLight
                    ? 'bg-slate-50 border-slate-200'
                    : 'bg-slate-900/90 border-slate-800'
                }`}
              >
                <span
                  className={`text-[11px] font-black flex items-center gap-1.5 tracking-wide ${
                    isLight ? 'text-amber-700' : 'text-amber-400'
                  }`}
                >
                  <Sparkles size={13} /> مصفوفة الهندسة والتنفيذ المعماري
                </span>
                <span className="text-[11px] text-slate-500 font-mono">
                  {block.rows.length} صفوف
                </span>
              </div>
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-right border-collapse">
                  <thead>
                    <tr
                      className={`border-b ${
                        isLight
                          ? 'bg-slate-100/80 border-slate-200'
                          : 'bg-slate-900/70 border-slate-800'
                      }`}
                    >
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className={`py-3.5 px-4 text-xs sm:text-sm font-black whitespace-nowrap ${
                            isLight ? 'text-slate-900' : 'text-slate-200'
                          }`}
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody
                    className={`divide-y text-sm ${
                      isLight ? 'divide-slate-200/80' : 'divide-slate-800/70'
                    }`}
                  >
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={`transition-colors ${
                          isLight
                            ? 'odd:bg-white even:bg-slate-50/50 hover:bg-cyan-50/40'
                            : 'hover:bg-slate-900/50'
                        }`}
                      >
                        {block.headers.map((header, cIdx) => (
                          <td key={cIdx} className="py-3.5 px-4 align-middle">
                            <TableCellContent
                              cell={row[cIdx] || ''}
                              headerText={header}
                              colIdx={cIdx}
                              isLight={isLight}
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
              className={`text-lg sm:text-xl font-black pt-4 flex items-center gap-2.5 border-t ${
                isLight
                  ? 'text-slate-950 border-slate-200'
                  : 'text-white border-slate-800/50'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  isLight ? 'bg-amber-600' : 'bg-amber-400'
                }`}
              />
              <span>{renderInlineContent(block.text, isLight)}</span>
            </h3>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={bIdx} className="space-y-3 pr-2">
              {block.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className={`w-2 h-2 rounded-full mt-3 shrink-0 ${
                      isLight ? 'bg-cyan-600' : 'bg-cyan-400/80'
                    }`}
                  />
                  <span className="flex-1 leading-[1.95]">
                    {renderInlineContent(item, isLight)}
                  </span>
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
                  <span
                    className={`w-6 h-6 rounded-lg border text-xs font-black flex items-center justify-center mt-1.5 shrink-0 font-mono ${
                      isLight
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-[1.95]">
                    {renderInlineContent(item, isLight)}
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p
            key={bIdx}
            className={`whitespace-pre-line leading-[2.05] ${
              isLight ? 'text-slate-700' : 'text-slate-300'
            }`}
          >
            {renderInlineContent(block.text, isLight)}
          </p>
        );
      })}

      {section.codeSnippet && section.codeSnippet.trim() && (
        <TerminalCodeBox
          code={section.codeSnippet}
          label={section.snippetLanguage || 'Production Implementation'}
        />
      )}

      {section.callout && section.callout.trim() && (
        <div
          className={`my-6 border-r-4 rounded-2xl p-4 sm:p-5 flex items-start gap-3 ${
            isLight
              ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs'
              : 'bg-amber-500/10 border-amber-400 text-amber-100'
          }`}
        >
          <Lightbulb
            size={20}
            className={`shrink-0 mt-1 ${isLight ? 'text-amber-600' : 'text-amber-400'}`}
          />
          <div
            className={`text-sm sm:text-base font-bold leading-relaxed ${
              isLight ? 'text-amber-950' : 'text-amber-100'
            }`}
          >
            {renderInlineContent(section.callout, isLight)}
          </div>
        </div>
      )}
    </div>
  );
};

export default RichArticleRenderer;