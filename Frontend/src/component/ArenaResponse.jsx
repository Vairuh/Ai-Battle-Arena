import { useState, useEffect } from 'react'

/* ─── Markdown Parser Helpers ─── */
function parseMarkdown(text) {
  if (!text) return []
  const sections = []
  const lines = text.split('\n')
  let current = null
  let buffer = []

  // Ensure we always have a section to write into
  const ensureCurrent = () => {
    if (!current) {
      current = { title: '', content: [] }
      sections.push(current)
    }
  }

  const flush = () => {
    if (buffer.length) {
      ensureCurrent()
      current.content.push({ type: 'para', text: buffer.join(' ').trim() })
      buffer = []
    }
  }

  lines.forEach(line => {
    const t = line.trim()
    if (!t || t === '---') { flush(); return }

    // Match any heading level: ###, ##, #
    const headingMatch = t.match(/^(#{1,3})\s+(.+)/)
    if (headingMatch) {
      flush()
      const title = headingMatch[2]
        .replace(/^\*{1,2}/, '').replace(/\*{1,2}\s*:?\s*$/, '').trim()
      current = { title, content: [] }
      sections.push(current)
    } else if (/^\d+\.\s/.test(t)) {
      // Numbered list item
      flush()
      ensureCurrent()
      current.content.push({ type: 'point', text: t.replace(/^\d+\.\s*/, '') })
    } else if (/^[-*]\s/.test(t)) {
      // Bullet list item (- or *)
      flush()
      ensureCurrent()
      current.content.push({ type: 'point', text: t.replace(/^[-*]\s*/, '') })
    } else {
      buffer.push(t)
    }
  })
  flush()
  return sections
}

function renderInlineMarkdown(text) {
  const parts = []
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*/g
  let last = 0, m
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={last}>{text.slice(last, m.index)}</span>)
    if (m[1]) parts.push(<strong key={m.index} className="font-semibold text-text-primary">{m[1]}</strong>)
    else parts.push(<em key={m.index} className="italic">{m[2]}</em>)
    last = regex.lastIndex
  }
  if (last < text.length) parts.push(<span key={last}>{text.slice(last)}</span>)
  return parts.length ? parts : text
}

/* ─── Score Bar Component ─── */
function ScoreBar({ value }) {
  const [w, setW] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setW((value / 10) * 100), 200)
    return () => clearTimeout(t)
  }, [value])
  return (
    <div className="h-1.5 w-full bg-bg-surface rounded-full overflow-hidden border border-border-subtle">
      <div 
        className="h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r from-neutral-600 to-white" 
        style={{ width: `${w}%` }} 
      />
    </div>
  )
}

/* ─── Individual Markdown Solution Column ─── */
function SolutionColumn({ label, solClass, data, score }) {
  const sections = parseMarkdown(data)

  const isFor = s => /favor|for\b|strength|pro|engineering|performance|positive/i.test(s.title)
  const isAgainst = s => /against|weak|con|lack|less|price|negative/i.test(s.title)
  const isRec = s => /recommendation|verdict|conclusion/i.test(s.title)

  return (
    <div className="flex flex-col bg-bg-card border border-border-subtle rounded-xl overflow-hidden min-w-0 transition-all duration-300 hover:border-border-accent hover:shadow-[0_0_15px_rgba(255,255,255,0.02)]">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-border-subtle bg-bg-surface/30">
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-wide uppercase ${
            solClass === 'sol1' 
              ? 'bg-white/10 text-white border-white/20' 
              : 'bg-neutral-800 text-neutral-300 border-neutral-700'
          }`}>
            {label}
          </span>
          <span className="text-xs font-semibold text-text-primary">Response Draft</span>
        </div>
        {score && (
          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-bg-base border border-border-muted text-text-secondary">
            {score}/10
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[360px] min-h-0 text-text-secondary text-xs leading-relaxed">
        {sections.map((sec, i) => {
          const forSec = isFor(sec)
          const againstSec = isAgainst(sec)
          const recSec = isRec(sec)
          return (
            <div key={i} className="space-y-2">
              {sec.title && (
                <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5 border-b border-border-subtle/50 pb-1">
                  {forSec && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                  {againstSec && <span className="w-1.5 h-1.5 rounded-full bg-neutral-600" />}
                  {recSec && <span className="w-1.5 h-1.5 rounded-full bg-neutral-400" />}
                  {sec.title}
                </div>
              )}
              {sec.content.map((item, j) => 
                recSec ? (
                  <div key={j} className="p-3 rounded-lg border border-white/10 bg-white/5 text-text-secondary">
                    {renderInlineMarkdown(item.text)}
                  </div>
                ) : (
                  <div key={j} className="p-2.5 rounded-md border border-border-subtle bg-bg-surface text-text-secondary">
                    {renderInlineMarkdown(item.text)}
                  </div>
                )
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ─── Judge Verdict Column ─── */
function JudgeVerdictColumn({ rec }) {
  const s1 = rec.solution_1_score
  const s2 = rec.solution_2_score
  const winner = s1 >= s2 ? 'Solution 1' : 'Solution 2'
  const diff = Math.abs(s1 - s2).toFixed(1)

  return (
    <div className="flex flex-col bg-bg-card border border-border-subtle rounded-xl overflow-hidden min-w-0 transition-all duration-300 hover:border-border-accent hover:shadow-[0_0_15px_rgba(255,255,255,0.02)]">
      {/* Header */}
      <div className="flex flex-col items-center p-3 border-b border-border-subtle bg-bg-surface/30">
        <span className="text-base">⚖️</span>
        <span className="text-[10px] font-bold text-white tracking-widest uppercase">Judge Verdict</span>
        <span className="text-[9px] text-text-muted">AI Evaluation Engine</span>
      </div>

      {/* Body */}
      <div className="flex-1 p-3.5 space-y-4 overflow-y-auto max-h-[360px] min-h-0">
        {/* Scores */}
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-text-secondary">Solution 1</span>
              <span className="font-mono font-bold text-white">{s1}<span className="text-[10px] text-text-dim">/10</span></span>
            </div>
            <ScoreBar value={s1} />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-text-secondary">Solution 2</span>
              <span className="font-mono font-bold text-white">{s2}<span className="text-[10px] text-text-dim">/10</span></span>
            </div>
            <ScoreBar value={s2} />
          </div>
        </div>

        {/* Winner Badge */}
        <div className="p-2.5 rounded-lg border border-white/20 bg-white/5 text-center space-y-0.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-neutral-300">🏆 Winner</div>
          <div className="text-xs font-bold text-white">{winner}</div>
          <div className="text-[9.5px] text-text-muted">+{diff} pts advantage</div>
        </div>

        {/* Divider */}
        <div className="h-px bg-border-subtle" />

        {/* Reasoning */}
        <div className="space-y-2.5">
          <div className="text-[9px] font-bold text-text-muted uppercase tracking-wider">Evaluation Details</div>
          
          <div className="p-2.5 rounded-md border border-border-subtle bg-bg-surface">
            <div className="text-[9.5px] font-bold text-white uppercase mb-1">Solution 1 Review</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">{rec.solution_1_reasoning}</p>
          </div>

          <div className="p-2.5 rounded-md border border-border-subtle bg-bg-surface">
            <div className="text-[9.5px] font-bold text-white uppercase mb-1">Solution 2 Review</div>
            <p className="text-text-secondary text-[11px] leading-relaxed">{rec.solution_2_reasoning}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Main ArenaResponse Export ─── */
export default function ArenaResponse({ solution_1, solution_2, judge_recommendation }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px_1fr] gap-4 min-h-0">
      <SolutionColumn 
        label="Solution 1" 
        solClass="sol1" 
        data={solution_1} 
        score={judge_recommendation?.solution_1_score} 
      />
      <JudgeVerdictColumn 
        rec={judge_recommendation} 
      />
      <SolutionColumn 
        label="Solution 2" 
        solClass="sol2" 
        data={solution_2} 
        score={judge_recommendation?.solution_2_score} 
      />
    </div>
  )
}
