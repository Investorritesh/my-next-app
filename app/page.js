"use client";

import { useState, useRef, useEffect } from "react";

// The new text generation endpoint
const POLLINATIONS_API_ENDPOINT = "https://text.pollinations.ai/";


export default function TradingChat() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi — I’m your AI ChatBot. How can I assist you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    // 1. Add user message
    setMessages((m) => [...m, { role: "user", text: trimmed }]);
    setInput("");
    setIsSending(true);

    // 2. Add a placeholder assistant message (will be updated after fetch)
    const newAssistantMessage = { role: "assistant", text: "Generating response..." };
    setMessages((m) => [...m, newAssistantMessage]);

    try {
      // --- Use Pollinations API (simple GET request) ---
      const encodedPrompt = encodeURIComponent(trimmed);
      const url = `${POLLINATIONS_API_ENDPOINT}${encodedPrompt}`;

      const response = await fetch(url, {
        method: "GET",
        headers: { "Content-Type": "text/plain" },
      });

      if (!response.ok) {
        throw new Error(`API returned status ${response.status}`);
      }
      
      // Get the full response text directly
      const responseText = await response.text();
      
      // Update the last message with the final response
      setMessages((prevMessages) => {
        const updated = [...prevMessages];
        const lastIndex = updated.length - 1;

        if (updated[lastIndex].role === "assistant") {
          updated[lastIndex].text = responseText;
        }

        return updated;
      });

    } catch (err) {
      console.error(err);
      setMessages((m) => {
        const updated = [...m];
        const lastIndex = updated.length - 1;
        
        // Update the placeholder message to an error
        if (updated[lastIndex].role === "assistant") {
             updated[lastIndex].text = "⚠️ Error: Could not reach the Pollinations API.";
        } else {
             updated.push({ role: "assistant", text: "⚠️ Error: Could not reach the Pollinations API." });
        }
        return updated;
      });
    } finally {
      setIsSending(false);
    }
  };
  
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(); 
    }
  };

  return (
    // ROOT DIV: Static bg classes replaced with bg-animated-gradient
    <div className="h-screen flex flex-col items-center p-4 sm:p-6 bg-animated-gradient transition-colors duration-500"> 
      
      {/* Header - Assuming text-rgb-glow is also added to globals.css */}
      <h2 className="text-3xl sm:text-4xl font-extrabold text-primary mb-6 text-center 
                     text-rgb-glow 
                     transition-shadow duration-300">
        🤖 AI ChatBot
      </h2>

      {/* Chat Container */}
      <div
        ref={listRef}
        className="w-full max-w-2xl flex-1 max-h-[75vh] sm:max-h-[85vh] min-h-75 sm:min-h-100 
                   bg-linear-to-br from-white/90 via-gray-50/90 to-white/90 /* Added opacity */
                   dark:from-slate-800/90 dark:via-slate-850/90 dark:to-slate-800/90 /* Added opacity */
                   border border-default rounded-2xl p-3 sm:p-4 mb-4 
                   overflow-auto 
                   shadow-2xl shadow-gray-400/50 dark:shadow-slate-950/70 
                   transition-all duration-500 transform hover:shadow-3xl" 
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`my-3 sm:my-4 flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-xl transition-all duration-200 ${ 
                m.role === "user"
                  ? "bg-user-message text-white rounded-br-sm shadow-xl hover:shadow-2xl active:scale-[0.99] transform" 
                  : "bg-bot-message dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-sm shadow-lg" 
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">
                {m.text}
              </p>
              <span
                className={`block text-xs mt-1 font-mono ${
                  m.role === "user" ? "text-indigo-200" : "text-secondary-light"
                }`}
              >
                {m.role === "user" ? "You" : "Bot"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Input and Button Area */}
      <div className="w-full max-w-2xl flex flex-col sm:flex-row items-center gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown} 
          rows={2}
          placeholder="Ask me about your query..."
          className="w-full sm:flex-1 p-3 sm:p-4 border border-default rounded-xl 
                     focus:outline-none focus:ring-4 focus:ring-primary/50 focus:border-primary 
                     resize-none 
                     bg-white dark:bg-slate-700 text-gray-900 dark:text-gray-100 
                     shadow-lg transition-all duration-300 transform focus:scale-[1.005]" 
        />
        <button
          onClick={handleSend}
          disabled={isSending}
          className="w-full sm:w-auto px-6 py-3 sm:px-8 sm:py-4 bg-primary text-white font-bold rounded-xl 
                     hover:opacity-95 active:scale-[0.95] 
                     transition-all duration-200 
                     disabled:opacity-50 
                     shadow-xl shadow-primary/50" 
        >
          {isSending ? "Processing..." : "Send Query"}
        </button>
      </div>
    </div>
  );
}