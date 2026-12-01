import { useEffect, useRef, useState } from "react";

import {
  MessageCircle,
  X,
  Send,
  Bot,
  LoaderCircle,
} from "lucide-react";

import "../assets/css/ai-assistant.css";

const API = "http://localhost:5000/api/assistant";

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 👋 Welcome to MemberClub. I'm your AI assistant. How can I help you today?",
    },
  ]);

  const messagesEndRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isOpen]);

  // Send message to backend
  const handleSend = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    // Prepare previous conversation history
    const history = messages
      .slice(1)
      .filter((item) =>
        ["user", "assistant"].includes(item.role)
      )
      .slice(-8)
      .map(({ role, content }) => ({
        role,
        content,
      }));

    // Add user message
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          history,
        }),
      });

      // Read backend response
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || `Server error: ${response.status}`
        );
      }

      if (!data.reply) {
        throw new Error("No reply received from AI.");
      }

      // Display AI response
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);

    } catch (error) {
      console.error("AI Assistant Error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Sorry! ${error.message}. Please try again.`,
        },
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-assistant">

      {/* FLOATING BUTTON */}
      {!isOpen && (
        <button
          type="button"
          className="ai-floating-btn"
          onClick={() => setIsOpen(true)}
          aria-label="Open AI assistant"
        >
          <MessageCircle size={27} />
          <span className="ai-notification"></span>
        </button>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div className="ai-chat-window">

          {/* HEADER */}
          <div className="ai-chat-header">

            <div className="ai-header-info">
              <div className="ai-avatar">
                <Bot size={25} />
              </div>

              <div>
                <h3>MemberClub AI</h3>
                <span>Online Assistant</span>
              </div>
            </div>

            <button
              type="button"
              className="ai-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI assistant"
            >
              <X size={22} />
            </button>

          </div>

          {/* MESSAGES */}
          <div className="ai-chat-body">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`ai-message ${item.role}`}
              >
                <div className="ai-message-content">
                  {item.content}
                </div>
              </div>
            ))}

            {/* LOADING */}
            {loading && (
              <div className="ai-message assistant">
                <div className="ai-message-content ai-loading">
                  <LoaderCircle
                    size={17}
                    className="ai-spinner"
                  />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef}></div>

          </div>

          {/* INPUT */}
          <form
            className="ai-chat-footer"
            onSubmit={handleSend}
          >
            <input
              type="text"
              placeholder="Ask me anything..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
              maxLength={2000}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
              aria-label="Send message"
            >
              {loading ? (
                <LoaderCircle
                  size={19}
                  className="ai-spinner"
                />
              ) : (
                <Send size={19} />
              )}
            </button>
          </form>

        </div>
      )}

    </div>
  );
};

export default AIAssistant;
