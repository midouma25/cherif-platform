import React, { useState, useEffect } from 'react';
import { Table2, FileText, Plus, Trash2, Code, AlertCircle } from 'lucide-react';

function extractTableFromBody(body = '') {
  const lines = String(body).split('\n');
  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    const next = lines[i + 1].trim();
    if (line.includes('|') && next.includes('|') && /^\|?\s*:?-{2,}:?\s*\|/.test(next)) {
      const headers = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      let endIdx = i + 2;
      const rows = [];
      while (endIdx < lines.length && lines[endIdx].trim().includes('|')) {
        const cells = lines[endIdx].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        rows.push(headers.map((_, colI) => cells[colI] || ''));
        endIdx++;
      }
      return {
        hasTable: true,
        beforeText: lines.slice(0, i).join('\n').trim(),
        afterText: lines.slice(endIdx).join('\n').trim(),
        headers,
        rows
      };
    }
  }
  return { hasTable: false };
}

function serializeTableToBody(beforeText, headers, rows, afterText) {
  const headerLine = `| ${headers.join(' | ')} |`;
  const sepLine = `| ${headers.map(() => '---').join(' | ')} |`;
  const rowLines = rows.map((r) => `| ${headers.map((_, i) => (r[i] || '').trim()).join(' | ')} |`);
  const tableMd = [headerLine, sepLine, ...rowLines].join('\n');

  return [beforeText, tableMd, afterText].filter(Boolean).join('\n\n');
}

const SectionContentEditor = ({ section, index, onChange }) => {
  const parsed = extractTableFromBody(section.body);
  const [mode, setMode] = useState(parsed.hasTable ? 'table' : 'text');

  useEffect(() => {
    const check = extractTableFromBody(section.body);
    if (check.hasTable && mode === 'text' && !section._manualTextMode) {
      setMode('table');
    }
  }, [section.body]);

  const handleInsertDefaultTable = () => {
    const defaultBody = serializeTableToBody(
      section.body || '',
      ['المحور', 'الأسلوب التقليدي ❌', 'البديل الذكي ✅', 'الرابط الرسمي'],
      [['المهمة الأولى', 'الأداة القديمة', 'الأداة الذكية', 'https://example.com']],
      ''
    );
    onChange(index, 'body', defaultBody);
    setMode('table');
  };

  const handleHeaderChange = (colIdx, val) => {
    if (!parsed.hasTable) return;
    const nextHeaders = [...parsed.headers];
    nextHeaders[colIdx] = val;
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, nextHeaders, parsed.rows, parsed.afterText));
  };

  const handleCellChange = (rowIdx, colIdx, val) => {
    if (!parsed.hasTable) return;
    const nextRows = parsed.rows.map((r) => [...r]);
    nextRows[rowIdx][colIdx] = val;
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  const handleAddRow = () => {
    if (!parsed.hasTable) return;
    const emptyRow = parsed.headers.map(() => '');
    const nextRows = [...parsed.rows, emptyRow];
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  const handleDeleteRow = (rowIdx) => {
    if (!parsed.hasTable || parsed.rows.length <= 1) return;
    const nextRows = parsed.rows.filter((_, i) => i !== rowIdx);
    onChange(index, 'body', serializeTableToBody(parsed.beforeText, parsed.headers, nextRows, parsed.afterText));
  };

  return (
    <div className="space-y-3">
      {/* شريط التبديل بين المحرر المرئي للجدول والنص */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {parsed.hasTable ? (
            <>
              <button
                type="button"
                onClick={() => setMode('table')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                  mode === 'table'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Table2 size={13} /> محرر الجدول المرئي ({parsed.rows.length} صفوف)
              </button>
              <button
                type="button"
                onClick={() => setMode('text')}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 transition-all ${
                  mode === 'text'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <FileText size={13} /> نص Markdown الخام
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleInsertDefaultTable}
              className="px-3 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-700 flex items-center gap-1.5 transition-all"
            >
              <Table2 size={13} /> + إدراج جدول مقارنة في هذا الفصل
            </button>
          )}
        </div>
      </div>

      {/* المحرر المرئي للجدول */}
      {parsed.hasTable && mode === 'table' ? (
        <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-3 space-y-3 overflow-x-auto">
          <table className="w-full text-right text-xs min-w-[540px]">
            <thead>
              <tr>
                {parsed.headers.map((h, cIdx) => (
                  <th key={cIdx} className="p-1">
                    <input
                      type="text"
                      value={h}
                      onChange={(e) => handleHeaderChange(cIdx, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-lg px-2.5 py-1.5 font-black text-cyan-300 outline-none"
                    />
                  </th>
                ))}
                <th className="w-8"></th>
              </tr>
            </thead>
            <tbody>
              {parsed.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="p-1">
                      <input
                        type="text"
                        value={cell}
                        dir={cell.startsWith('http') ? 'ltr' : 'rtl'}
                        onChange={(e) => handleCellChange(rIdx, cIdx, e.target.value)}
                        className="w-full bg-slate-900/80 border border-slate-800 focus:border-indigo-400 rounded-lg px-2.5 py-1.5 text-slate-200 outline-none"
                      />
                    </td>
                  ))}
                  <td className="p-1 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeleteRow(rIdx)}
                      disabled={parsed.rows.length <= 1}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg disabled:opacity-30"
                      title="حذف الصف"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            type="button"
            onClick={handleAddRow}
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 px-2 py-1"
          >
            <Plus size={14} /> إضافة صف مقارنة جديد
          </button>
        </div>
      ) : (
        <textarea
          required
          rows={5}
          placeholder="نص ومحتوى هذا الفصل... (يدعم **النص العريض** والقوائم والجداول)"
          value={section.body}
          onChange={(e) => onChange(index, 'body', e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-slate-200 outline-none focus:border-indigo-500 leading-relaxed"
        />
      )}

      {/* حقول الكود البرمجي والملاحظة الهندسية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
            <Code size={13} /> كود برمجي مرفق (اختياري)
          </label>
          <textarea
            dir="ltr"
            rows={2}
            placeholder="const xeriv = initEngine();"
            value={section.codeSnippet || ''}
            onChange={(e) => onChange(index, 'codeSnippet', e.target.value)}
            className="w-full bg-[#030712] border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-emerald-400 outline-none focus:border-emerald-500"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
            <AlertCircle size={13} /> ملاحظة هندسية بارزة (اختياري)
          </label>
          <textarea
            rows={2}
            placeholder="نصيحة معمارية أو تحذير تقني للقارئ..."
            value={section.callout || ''}
            onChange={(e) => onChange(index, 'callout', e.target.value)}
            className="w-full bg-[#030712] border border-slate-800 rounded-xl p-2.5 text-xs text-amber-200 outline-none focus:border-amber-500"
          />
        </div>
      </div>
    </div>
  );
};

export default SectionContentEditor;