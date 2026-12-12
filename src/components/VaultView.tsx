import { usableQuestion } from '../utils/raidRules';
import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Star, Upload } from 'lucide-react';
import { BankManifestItem, PlayerProfile, Question } from '../types';
import { sfx } from '../utils/sound';

interface Props {
  banks: BankManifestItem[];
  allQuestions: Question[];
  profile: PlayerProfile;
  onToggleFavorite: (qId: string) => void;
  onImportCustomQuestions: (bankName: string, questions: Question[]) => void;
}

export const VaultView: React.FC<Props> = ({
  banks,
  allQuestions,
  profile,
  onToggleFavorite,
  onImportCustomQuestions
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'wrong' | 'fav'>('all');
  const [selectedBank, setSelectedBank] = useState<string>('all');
  const [page, setPage] = useState(0);
  const pageSize = 32;
  const [keyword, setKeyword] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string>('');

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase();
    const wrong = new Set(profile.wrongIds);
    const favorites = new Set(profile.favoriteIds);
    return allQuestions
      .filter((q) => {
        if (filterMode === 'wrong' && !wrong.has(q.id)) return false;
        if (filterMode === 'fav' && !favorites.has(q.id)) return false;
        if (selectedBank !== 'all' && q.bankId !== selectedBank) return false;
        if (kw && !q.question.toLowerCase().includes(kw) && !q.explanation.toLowerCase().includes(kw)) return false;
        return true;
      });
  }, [allQuestions, filterMode, selectedBank, keyword, profile.wrongIds, profile.favoriteIds]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages - 1);
  const go = (index: number) => {
    setPage(index);
    setOpenId(null);
    document.querySelector('.vault-list')?.scrollTo(0, 0);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const raw = JSON.parse(text);
      if (!Array.isArray(raw)) throw new Error('JSON 根节点必须是数组');
      const bankId = `custom_${Date.now()}`;
      const bankName = file.name.replace(/\.json$/i, '');
      const parsed: Question[] = raw
        .filter((q) => q && q.question && q.A && q.B && q.answer)
        .map((q, idx) => ({
          id: `${bankId}_${idx + 1}`,
          bankId,
          bankName,
          question: String(q.question).trim(),
          A: String(q.A || '').trim(),
          B: String(q.B || '').trim(),
          C: String(q.C || '').trim(),
          D: String(q.D || '').trim(),
          answer: String(q.answer).trim().toUpperCase(),
          explanation: String(q.explanation || '暂无解析').trim()
        }));
      if (parsed.length !== raw.length || !parsed.every(usableQuestion)) throw Error('题干和选项不能为空，答案须对应一个有效选项 A–D');
      if (parsed.length === 0) throw new Error('未识别到有效题目字段（需要 question / A / B / answer）');
      onImportCustomQuestions(bankName, parsed);
      sfx.playExtract();
      setImportMsg(`成功导入【${bankName}】共 ${parsed.length} 道新题目，已保存在本机。`);
    } catch (err) {
      sfx.playDenied();
      setImportMsg(`导入失败：${err instanceof Error ? err.message : '格式错误'}`);
    }
    e.target.value = '';
  };

  return (
    <div className="tac-panel">
      <div className="tac-panel-title">
        <span>题库弹药仓库 // QUESTION VAULT ({allQuestions.length} 题已就绪)</span>
        <label className="icon-btn" style={{ cursor: 'pointer' }}>
          <Upload size={13} /> 导入新 JSON 题库
          <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
        </label>
      </div>

      {importMsg && (
        <div
          style={{
            marginBottom: 12,
            padding: '8px 12px',
            background: 'rgba(34,255,102,0.1)',
            border: '1px solid var(--green)',
            fontSize: 12,
            color: 'var(--green)'
          }}
        >
          {importMsg}
        </div>
      )}

      {/* Filter Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['all', 'wrong', 'fav'] as const).map((m) => (
            <button
              key={m}
              className={`nav-tab ${filterMode === m ? 'active' : ''}`}
              style={{ border: '1px solid var(--border-subtle)', padding: '6px 12px' }}
              onClick={() => {
                sfx.playClick();
                go(0); setFilterMode(m);
              }}
            >
              {m === 'all' ? '全部题目' : m === 'wrong' ? `错题本 (${profile.wrongIds.length})` : `收藏 (${profile.favoriteIds.length})`}
            </button>
          ))}
        </div>

        <select
          value={selectedBank}
          onChange={(e) => {go(0); setSelectedBank(e.target.value);}}
          style={{
            background: '#0a100e',
            border: '1px solid var(--border-subtle)',
            color: '#fff',
            padding: '6px 10px',
            fontSize: 13
          }}
        >
          <option value="all">全部题库 ({banks.length})</option>
          {banks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.count})
            </option>
          ))}
        </select>

        <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 10, color: '#586c63' }} />
          <input
            value={keyword}
            onChange={(e) => {go(0); setKeyword(e.target.value);}}
            placeholder="搜索题干或解析关键词..."
            style={{
              width: '100%',
              padding: '7px 12px 7px 32px',
              background: '#0a100e',
              border: '1px solid var(--border-subtle)',
              color: '#fff',
              fontSize: 13
            }}
          />
        </div>
      </div>

      <div className="vault-pages">
        <span>共 {filtered.length} 题</span>
        <button className="icon-btn" disabled={!currentPage} onClick={() => go(currentPage - 1)}>上一页</button>
        {currentPage + 1} / {pages}
        <button className="icon-btn" disabled={currentPage + 1 >= pages} onClick={() => go(currentPage + 1)}>下一页</button>
      </div>
      {/* Question List */}
      <div className="vault-list" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>没有匹配的题目记录。</div>
        ) : (
          filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((q) => {
            const isOpen = openId === q.id;
            const isFav = profile.favoriteIds.includes(q.id);
            const isWrong = profile.wrongIds.includes(q.id);
            return (
              <div
                key={q.id}
                style={{
                  border: '1px solid var(--border-subtle)',
                  background: 'rgba(255,255,255,0.02)',
                  padding: '12px 14px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                  <div
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => {
                      sfx.playClick();
                      setOpenId(isOpen ? null : q.id);
                    }}
                  >
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--green)' }}>
                        [{q.bankName}]
                      </span>
                      {isWrong && (
                        <span style={{ fontSize: 10, padding: '1px 6px', background: 'rgba(255,59,78,0.18)', color: '#ff6b7a' }}>
                          错题记录
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 14, lineHeight: 1.6, color: '#e8f1ec' }}>{q.question}</div>
                  </div>
                  <button
                    className="icon-btn"
                    onClick={() => {
                      sfx.playClick();
                      onToggleFavorite(q.id);
                    }}
                    title="收藏题目"
                  >
                    <Star size={14} fill={isFav ? '#f5b041' : 'none'} color={isFav ? '#f5b041' : '#8aa095'} />
                  </button>
                </div>

                {isOpen && (
                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 13 }}>
                    <div className="vault-options-grid">
                      {(['A', 'B', 'C', 'D'] as const).filter(k => q[k]).map((k) => (
                        <div
                          key={k}
                          style={{
                            padding: '6px 10px',
                            background: q.answer === k ? 'rgba(34,255,102,0.12)' : 'rgba(255,255,255,0.02)',
                            border: q.answer === k ? '1px solid var(--green)' : '1px solid rgba(255,255,255,0.06)',
                            color: q.answer === k ? 'var(--green)' : 'var(--text-dim)'
                          }}
                        >
                          <strong>{k}.</strong> {q[k]}
                        </div>
                      ))}
                    </div>
                    <div style={{ color: '#b7ccc0', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                      <strong style={{ color: 'var(--amber)' }}>
                        <BookOpen size={13} style={{ verticalAlign: -2, marginRight: 4 }} />
                        正确答案 {q.answer} · 战术解析：
                      </strong>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
