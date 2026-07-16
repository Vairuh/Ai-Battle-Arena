import axios from 'axios';

// Compact mock generator for local/offline fallback mode
function generateFallbackMockResponse(promptText) {
  const cleanPrompt = promptText.toLowerCase();

  if (cleanPrompt.includes('supercar') || cleanPrompt.includes('porsche')) {
    return {
      solution_1: `### **Points in Favor (Solution 1):**
1. **Heritage and Engineering**: Storied racing pedigree and unmatched drivability.
2. **Daily Usability**: Combines extreme speed with practical daily-drive qualities.

### **Points Against (Solution 1):**
1. **Less Exclusive**: Higher production volume than Italian exotics.
2. **Conservative Design**: Traditional silhouette has barely changed for decades.

### **Recommendation:**
The points in favor are stronger due to superior build and reliability.`,
      solution_2: `### **For Porsche as Supercar:**
1. **Engineering Reliability**: Famous for high track performance with low maintenance.
2. **Practical Tech**: Taycan and Turbo models offer 0-60 in <2.5s with usable interior.

### **Against Porsche:**
1. **Exotic Appeal**: Lacks V10/V12 theatrical styling.
2. **Prestige vs Price**: Lacks the fantasy rarity of Pagani or Bugatti.

### **Recommendation:**
Porsche makes the best all-around real-world supercar.`,
      judge_recommendation: {
        solution_1_score: 8.5,
        solution_2_score: 9.5,
        solution_1_reasoning: "Excellent, clear breakdown but a bit standard.",
        solution_2_reasoning: "Brilliant distinction between real-world and fantasy supercars."
      }
    };
  }

  // Fallback for general prompts
  return {
    solution_1: `### **Arguments for Solution 1:**
1. **Ease of Onboarding**: Straightforward, standard, and easy to configure.
2. **Proven Stack**: Utilizes industry-standard principles.

### **Arguments against Solution 1:**
1. **Depth Limits**: Ignores edge cases and deep performance optimizations.

### **Recommendation:**
Solution 1 is best for simple, fast implementations.`,
    solution_2: `### **Arguments for Solution 2:**
1. **Production-Ready Optimization**: Digs deep into complex requirements, APIs, and edge cases.
2. **Actionable Roadmap**: Clear structural guidelines.

### **Arguments against Solution 2:**
1. **Complexity overhead**: Overwhelming for trivial projects.

### **Recommendation:**
Solution 2 is highly recommended for production scale.`,
    judge_recommendation: {
      solution_1_score: 7.5,
      solution_2_score: 9.0,
      solution_1_reasoning: "Good conceptual start but lacks specific real-world details.",
      solution_2_reasoning: "Outstanding details, concrete suggestions, and excellent structure."
    }
  };
}

export default function ChatInterface({
  input,
  setInput,
  loading,
  setLoading,
  inputRef,
  activeConv,
  setConversations
}) {
  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setLoading(true);

    const newMsgId = 'msg_' + Date.now();

    setConversations(prev => prev.map(conv => {
      if (conv.id === activeConv?.id) {
        return {
          ...conv,
          title: conv.messages.length === 0 ? text.slice(0, 35) + '...' : conv.title,
          messages: [
            ...conv.messages,
            {
              id: newMsgId,
              prompt: text,
              solution_1: "",
              solution_2: "",
              judge_recommendation: null
            }
          ]
        };
      }
      return conv;
    }));

    let responseData;
    try {
      console.log("Sending request to backend with prompt:", text);
      const response = await axios.post("http://localhost:3000/invoke", {
        input: text  // ✅ matches req.body.input in backend
      });
      
      console.log("Raw response from backend:", response);
      
      let data = response.data;
      
      // Handle backend wrapping in { result: ... }
      if (data && data.result !== undefined) {
        data = data.result;
      }
      
      // Handle stringified JSON responses from the backend
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch (e) {
          console.warn("Failed to parse stringified backend data as JSON:", e);
        }
      }
      
      console.log("Final parsed battle data:", data);
      responseData = data;
    } catch (err) {
      console.warn("Backend offline or request failed. Falling back to mock generator.", err);
      await new Promise(r => setTimeout(r, 800));
      responseData = generateFallbackMockResponse(text);
    }


    setConversations(prev => prev.map(conv => {
      if (conv.id === activeConv?.id) {
        return {
          ...conv,
          messages: conv.messages.map(msg => {
            if (msg.id === newMsgId) {
              return {
                ...msg,
                solution_1: responseData.solution_1,
                solution_2: responseData.solution_2,
                judge_recommendation: responseData.judge_recommendation
              };
            }
            return msg;
          })
        };
      }
      return conv;
    }));

    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <footer className="bg-bg-surface border border-border-subtle rounded-2xl p-3 flex flex-col gap-2 shrink-0">

      {/* Suggestion prompt helpers */}
      {activeConv?.messages?.length === 0 && (
        <div className="flex flex-wrap gap-2 pb-1">
          <button
            onClick={() => {
              const txt = "Is Porsche the best supercar? Give me 2 points for and against, and then give your recommendation";
              setInput(txt);
              setTimeout(() => {
                inputRef.current?.focus();
              }, 50);
            }}
            className="text-[10px] bg-bg-card hover:bg-bg-card-hover border border-border-subtle text-text-secondary px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            🏎️ Porsche Supercar Debate
          </button>
          <button
            onClick={() => {
              const txt = "Should developers learn C++ before Python? Give me 2 points for and against, and then give your recommendation";
              setInput(txt);
              setTimeout(() => {
                inputRef.current?.focus();
              }, 50);
            }}
            className="text-[10px] bg-bg-card hover:bg-bg-card-hover border border-border-subtle text-text-secondary px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            💻 C++ vs Python First
          </button>
          <button
            onClick={() => {
              const txt = "Is automated testing better than manual testing? Give 2 points for and against, and recommend a strategy";
              setInput(txt);
              setTimeout(() => {
                inputRef.current?.focus();
              }, 50);
            }}
            className="text-[10px] bg-bg-card hover:bg-bg-card-hover border border-border-subtle text-text-secondary px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            🧪 Testing Automation vs Manual
          </button>
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex-1 bg-bg-input border border-border-muted hover:border-border-accent focus-within:border-white/40 focus-within:shadow-[0_0_12px_rgba(255,255,255,0.03)] rounded-xl flex items-center gap-2 px-3 py-2 transition-all">
          <textarea
            ref={inputRef}
            id="chat-input"
            className="flex-1 bg-transparent text-text-primary text-xs placeholder:text-text-dim outline-none resize-none h-5 max-h-5 overflow-hidden"
            placeholder="Submit inquiry for a multi-model battle..."
            value={input}
            rows={1}
            disabled={loading}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button
            onClick={handleSend}
            id="send-btn"
            disabled={loading || !input.trim()}
            className="w-7 h-7 rounded-lg bg-white hover:bg-neutral-200 disabled:opacity-20 text-black flex items-center justify-center transition-all cursor-pointer text-xs font-bold"
            title="Send query"
          >
            {loading ? (
              <span className="w-3.5 h-3.5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
            ) : '↑'}
          </button>
        </div>
      </div>
    </footer>
  );
}
