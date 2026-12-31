"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Bot, Loader2, Send, UserRound } from "lucide-react";
import MarkdownMessage from "@/components/chat/MarkdownMessage";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm the **GreenBasket Assistant**. I can only help with GreenBasket-related questions — products, orders, delivery, payments, and your account. What would you like to know?",
};

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending, error]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = input.trim();
    if (!text || sending) return;

    const userId = `user-${Date.now()}`;
    setMessages((prev) => [...prev, { id: userId, role: "user", content: text }]);
    setInput("");
    setSending(true);
    setError(null);

    try {
      const response = await fetch("/api/backend/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
        cache: "no-store",
        credentials: "same-origin",
      });

      const data = (await response.json().catch(() => null)) as
        | { message?: string; success?: boolean }
        | null;

      if (!response.ok || data?.success === false) {
        throw new Error(data?.message || "Could not get a reply. Please try again.");
      }

      const reply = data?.message?.trim();
      if (!reply) {
        throw new Error("The assistant returned an empty response.");
      }

      setMessages((prev) => [
        ...prev,
        { id: `assistant-${Date.now()}`, role: "assistant", content: reply },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <div className="flex h-[calc(100dvh-6rem)] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm sm:h-[calc(100dvh-7rem)] lg:h-[calc(100dvh-8rem)]">
      <header className="flex items-center gap-3 border-b border-green-100 bg-green-50/60 px-4 py-3 sm:px-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white">
          <Bot className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold text-gray-900 sm:text-base">
            GreenBasket Assistant
          </h1>
          <p className="truncate text-xs text-gray-500">
            GreenBasket questions only · products, orders, delivery, payments
          </p>
        </div>
      </header>

      <div
        role="log"
        aria-live="polite"
        aria-busy={sending}
        aria-label="Chat messages"
        className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
      >
        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div
              key={message.id}
              className={`flex items-end gap-2 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Bot className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              {isUser ? (
                <p className="max-w-[80%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-green-600 px-4 py-2.5 text-sm leading-6 text-white">
                  <span className="sr-only">You: </span>
                  {message.content}
                </p>
              ) : (
                <div className="min-w-0 max-w-[80%] rounded-2xl rounded-bl-sm bg-green-50 px-4 py-2.5 text-sm leading-6 text-gray-800">
                  <span className="sr-only">Assistant: </span>
                  <MarkdownMessage content={message.content} />
                </div>
              )}
              {isUser && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
            </div>
          );
        })}

        {sending && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-end justify-start gap-2"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm bg-green-50 px-4 py-3">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-600 [animation-delay:-0.3s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-600 [animation-delay:-0.15s]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-green-600" />
              </span>
              <span className="text-xs font-medium text-gray-500">
                Assistant is typing...
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="border-t border-green-100 bg-white p-3 sm:p-4"
      >
        {error && (
          <p role="alert" className="mb-2 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
        <div className="flex items-end gap-2 rounded-xl border border-green-200 bg-green-50/40 p-2 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-500/20">
          <label htmlFor="chat-input" className="sr-only">
            Type your message
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-600 text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-2 hidden text-center text-xs text-gray-400 sm:block">
          Press Enter to send · Shift + Enter for a new line
        </p>
      </form>
    </div>
  );
}
