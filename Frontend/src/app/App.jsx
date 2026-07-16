import { useState, useRef, useEffect } from 'react'
import ArenaResponse from '../component/ArenaResponse'
import ChatInterface from '../component/ChatInterface'
import UserMessage from '../component/UserMessage'

/* ─── Sidebar Component ─── */
function Sidebar({ history, activeConvId, setActiveConvId, onNewConversation }) {
  return (
    <aside className="w-64 bg-bg-surface border border-border-subtle rounded-2xl flex flex-col overflow-hidden shrink-0">
      {/* App Branding */}
      <div className="flex items-center gap-3 p-4 border-b border-border-subtle bg-bg-surface/30">
        <div className="w-8 h-8 rounded-lg bg-white text-black flex items-center justify-center text-sm font-bold shadow-[0_0_15px_rgba(255,255,255,0.1)]">
          ⚔️
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-bold text-text-primary tracking-wide">AI Battle Arena</span>
          <span className="text-[9px] font-semibold text-text-muted uppercase tracking-widest">Monochrome System</span>
        </div>
      </div>

      {/* Action Button */}
      <button 
        onClick={onNewConversation}
        id="new-chat-btn"
        className="mx-3.5 mt-4 mb-2 bg-white text-black border border-white hover:bg-neutral-200 transition-all py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>＋</span> New Arena
      </button>

      {/* Recents list */}
      <div className="text-[9.5px] font-bold text-text-dim uppercase tracking-wider px-4 py-2 mt-2">Active Arenas</div>
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        {history.map(conv => (
          <div 
            key={conv.id} 
            onClick={() => setActiveConvId(conv.id)}
            className={`p-3 rounded-xl cursor-pointer border transition-all text-xs flex flex-col gap-1 ${
              conv.id === activeConvId 
                ? 'bg-white/10 border-white/20 text-white' 
                : 'bg-transparent border-transparent hover:bg-bg-card hover:border-border-subtle text-text-secondary'
            }`}
          >
            <div className="font-medium truncate">{conv.title}</div>
            <div className="text-[9px] text-text-muted">{conv.messages.length} battle turns</div>
          </div>
        ))}
      </div>

      {/* User profile details */}
      <div className="p-4 border-t border-border-subtle flex items-center gap-3 bg-bg-surface/30">
        <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-black uppercase shadow-sm">
          U
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold text-text-secondary truncate">vaibhav</span>
          <span className="text-[9px] text-text-dim">Enterprise Plan</span>
        </div>
      </div>
    </aside>
  )
}

/* ─── Skeleton Loading Cards ─── */
function LoadingBattleBlock() {
  return (
    <div className="space-y-3 p-4 bg-bg-surface border border-border-subtle rounded-2xl animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-border-muted" />
        <div className="h-4 bg-border-muted rounded w-1/3" />
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px_1fr] gap-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-bg-card border border-border-subtle rounded-xl p-4 space-y-4">
            <div className="h-4 bg-border-muted rounded w-1/2" />
            <div className="space-y-2">
              <div className="h-3 bg-border-muted rounded w-full" />
              <div className="h-3 bg-border-muted rounded w-5/6" />
              <div className="h-3 bg-border-muted rounded w-4/5" />
            </div>
            <div className="h-20 bg-border-muted rounded w-full" />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ─── Main App Component ─── */
export default function App() {
  const initialId = 'arena_' + Date.now()
  const [conversations, setConversations] = useState([
    { id: initialId, title: 'New Battle Arena', messages: [] }
  ])

  const [activeConvId, setActiveConvId] = useState(initialId)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)
  const feedEndRef = useRef(null)

  const activeConv = conversations.find(c => c.id === activeConvId) || conversations[0]

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages, loading])



  const handleNewConversation = () => {
    const newId = 'arena_' + Date.now()
    const newConv = {
      id: newId,
      title: "New Battle Arena",
      messages: []
    }
    setConversations(prev => [newConv, ...prev])
    setActiveConvId(newId)
    setTimeout(() => inputRef.current?.focus(), 50)
  }


  const activeTitle = messagesForTitle()

  function messagesForTitle() {
    return activeConv?.title || "New Arena"
  }

  return (
    <div className="h-screen w-screen bg-bg-base text-text-primary flex p-4 gap-4 overflow-hidden select-none">
      
      {/* ── Sidebar Column ── */}
      <Sidebar 
        history={conversations} 
        activeConvId={activeConvId} 
        setActiveConvId={setActiveConvId}
        onNewConversation={handleNewConversation}
      />

      {/* ── Main Panel Column ── */}
      <main className="flex-1 flex flex-col min-w-0 h-full gap-4">
        
        {/* Upper Navigation Header */}
        <header className="bg-bg-surface border border-border-subtle rounded-2xl px-5 py-3.5 flex items-center justify-between shrink-0">
          <div className="flex flex-col">
            <span className="text-xs text-text-muted font-medium">Currently active</span>
            <span className="text-xs font-bold text-text-primary truncate max-w-md">{activeTitle}</span>
          </div>
          <span className="text-[9.5px] font-bold px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white uppercase tracking-wider">
            Evaluation Feed
          </span>
        </header>

        {/* Dynamic scrollable message/battle feed */}
        <div className="flex-1 overflow-y-auto space-y-6 pr-1 min-h-0">
          {activeConv?.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
              <span className="text-3xl opacity-20">🛡️</span>
              <div className="text-xs font-bold text-text-muted">Start an AI Arena Fight</div>
              <p className="text-[11px] text-text-dim max-w-xs leading-relaxed">
                Type any technical query, prompt, or question in the box below. We will launch 2 custom draft answers and judge them instantly.
              </p>
            </div>
          ) : (
            activeConv.messages.map((msg, index) => (
              <div key={msg.id} className="space-y-3">
                
                {/* User Message Header Component */}
                <UserMessage prompt={msg.prompt} index={index} />

                {/* 3 Column side-by-side solutions / judge */}
                {msg.judge_recommendation && (
                  <ArenaResponse 
                    solution_1={msg.solution_1} 
                    solution_2={msg.solution_2} 
                    judge_recommendation={msg.judge_recommendation} 
                  />
                )}

              </div>
            ))
          )}

          {/* Loading state placeholders */}
          {loading && <LoadingBattleBlock />}
          
          {/* Scroll Target */}
          <div ref={feedEndRef} />
        </div>

        {/* Bottom input area (ChatInterface) */}
        <ChatInterface 
          input={input}
          setInput={setInput}
          loading={loading}
          setLoading={setLoading}
          inputRef={inputRef}
          activeConv={activeConv}
          setConversations={setConversations}
        />

      </main>
    </div>
  )
}
