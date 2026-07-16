export default function UserMessage({ prompt, index }) {
  return (
    <div className="flex items-start gap-3 bg-bg-surface/40 p-3 rounded-xl border border-border-subtle/40">
      <div className="w-6.5 h-6.5 rounded-full bg-white text-black flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
        {index + 1}
      </div>
      <div className="space-y-1 min-w-0 flex-1">
        <div className="text-[9.5px] font-bold text-text-muted uppercase tracking-wider">User Inquiry</div>
        <p className="text-xs font-medium text-text-secondary leading-relaxed break-words">{prompt}</p>
      </div>
    </div>
  )
}
