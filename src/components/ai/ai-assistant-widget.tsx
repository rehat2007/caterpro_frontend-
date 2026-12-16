"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import { AlertCircle, MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared/spinner";
import { apiPost, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** True for locally generated error bubbles (not sent to the API). */
  error?: boolean;
}

const WELCOME_MESSAGE =
  "Hi! I'm the **CaterPro Assistant** 👋 Tell me about your event — type, guest count, budget and food preferences — and I'll suggest suitable catering packages from our live catalog.";

const SUGGESTIONS = [
  "Birthday party for 80 guests with a ৳40,000 budget",
  "How does payment work?",
  "Suggest a wedding menu for 150 guests",
];

/** Render markdown links: internal `/packages/...` links become Next.js links. */
const markdownComponents: Components = {
  a: ({ href, children }) => {
    if (href && href.startsWith("/")) {
      return (
        <Link href={href} className="font-semibold text-paprika underline underline-offset-2">
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noreferrer" className="text-paprika underline">
        {children}
      </a>
    );
  },
};

let messageCounter = 0;
function createMessage(role: ChatMessage["role"], content: string, error = false): ChatMessage {
  messageCounter += 1;
  return { id: `msg-${Date.now()}-${messageCounter}`, role, content, error };
}

/**
 * Floating "CaterPro Assistant" chat widget.
 * Mounted in the root layout so it is available on public pages and dashboards.
 * The server keeps the Gemini key; this component only talks to POST /api/ai/chat.
 */
export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([createMessage("assistant", WELCOME_MESSAGE)]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to the newest message.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  // Focus the input when the panel opens.
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  // Auto-grow the textarea as the user types (up to 120px) and shrink back after sending.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input, open]);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || loading) return;

    // Remove any previous error bubbles and add the new user message.
    const baseHistory = messages.filter((message) => !message.error);
    const userMessage = createMessage("user", text);
    const nextHistory = [...baseHistory, userMessage];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    // Only the last 10 non-error messages are sent; the server is stateless.
    const payload = nextHistory.slice(-10).map((message) => ({
      role: message.role,
      content: message.content,
    }));

    try {
      const response = await apiPost<{ reply: string }>("/ai/chat", { messages: payload }, { auth: false });
      setMessages((current) => [...current, createMessage("assistant", response.data.reply)]);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "The CaterPro Assistant couldn't answer right now. Please check your connection and try again.";
      setMessages((current) => [...current, createMessage("assistant", message, true)]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage(input);
    }
  }

  function handleClear() {
    setMessages([createMessage("assistant", WELCOME_MESSAGE)]);
    setInput("");
    setLoading(false);
  }

  /** Retry: drop the error bubble and resend the last user message. */
  function handleRetry() {
    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    if (!lastUser) return;
    setMessages((current) => current.filter((message) => !message.error && message.id !== lastUser.id));
    // Re-send after state update so the history does not contain duplicates.
    setTimeout(() => {
      setMessages((current) => {
        if (current.some((message) => message.role === "user" && message.content === lastUser.content)) return current;
        return current;
      });
      void resendAfterRetry(lastUser.content);
    }, 0);
  }

  async function resendAfterRetry(text: string) {
    const history = messages.filter((message) => !message.error && !(message.role === "user" && message.content === text));
    const payload = [...history.map((m) => ({ role: m.role, content: m.content })), { role: "user" as const, content: text }].slice(-10);
    const userMessage = createMessage("user", text);
    setMessages([...history, userMessage]);
    setLoading(true);
    try {
      const response = await apiPost<{ reply: string }>("/ai/chat", { messages: payload }, { auth: false });
      setMessages((current) => [...current, createMessage("assistant", response.data.reply)]);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "The assistant couldn't answer right now. Please try again.";
      setMessages((current) => [...current, createMessage("assistant", message, true)]);
    } finally {
      setLoading(false);
    }
  }

  const showSuggestions = messages.length === 1 && !loading;

  return (
    <>
      {/* Chat panel */}
      {open ? (
        <div
          role="dialog"
          aria-label="CaterPro Assistant chat"
          className="fixed right-4 bottom-24 z-50 flex h-[560px] max-h-[calc(100vh-7.5rem)] w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-espresso px-4 py-3.5 text-cream">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-saffron text-espresso">
                <Sparkles className="size-5" />
              </span>
              <div>
                <p className="font-heading text-base leading-tight font-semibold">CaterPro Assistant</p>
                <p className="text-[11px] text-cream/60">AI catering helper · live packages only</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear chat"
                title="Clear chat"
                className="flex size-8 items-center justify-center rounded-lg text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                title="Close"
                className="flex size-8 items-center justify-center rounded-lg text-cream/70 transition-colors hover:bg-cream/10 hover:text-cream"
              >
                <X className="size-4.5" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-background/60 p-4">
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-espresso px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-cream">
                  {message.content}
                </div>
              ) : (
                <div
                  key={message.id}
                  className={cn(
                    "mr-auto max-w-[92%] rounded-2xl rounded-bl-sm border px-3.5 py-2.5 text-sm leading-relaxed",
                    message.error
                      ? "border-destructive/25 bg-red-50 text-red-700"
                      : "border-border bg-card text-foreground"
                  )}
                >
                  {message.error ? (
                    <div className="space-y-2">
                      <p className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 size-4 shrink-0" /> {message.content}
                      </p>
                      <Button type="button" variant="outline" size="sm" onClick={handleRetry} disabled={loading}>
                        <RotateCcw /> Retry
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-1.5 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-4 [&_p]:leading-relaxed [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-4">
                      <ReactMarkdown components={markdownComponents}>{message.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              )
            )}

            {/* Typing indicator */}
            {loading ? (
              <div className="mr-auto flex w-fit items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-sm text-muted-foreground">
                <Spinner className="size-3.5 text-saffron" />
                CaterPro Assistant is thinking…
              </div>
            ) : null}

            {/* Suggestion chips */}
            {showSuggestions ? (
              <div className="flex flex-col gap-2 pt-1">
                <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Try asking</p>
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    className="rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:border-saffron hover:bg-accent/60"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="border-t border-border bg-card p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="ai-chat-input" className="sr-only">
                Message the CaterPro Assistant
              </label>
              <textarea
                id="ai-chat-input"
                ref={inputRef}
                rows={1}
                maxLength={1000}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about packages or budgets..."
                className="max-h-[120px] min-h-11 flex-1 resize-none overflow-y-auto rounded-2xl border border-input bg-background px-3.5 py-2.5 text-sm leading-5 shadow-xs outline-none placeholder:text-muted-foreground/75 focus-visible:border-saffron focus-visible:ring-3 focus-visible:ring-saffron/25 disabled:opacity-60"
                disabled={loading}
              />
              <Button
                type="submit"
                size="icon"
                className="size-11 shrink-0 rounded-2xl bg-saffron text-espresso shadow-sm hover:bg-saffron/90 disabled:bg-secondary disabled:text-muted-foreground disabled:opacity-100"
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                {loading ? <Spinner /> : <Send className="size-4.5" />}
              </Button>
            </div>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              AI can make mistakes — confirm prices and menus on the package page.
            </p>
          </form>
        </div>
      ) : null}

      {/* Floating launcher button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        className="fixed right-4 bottom-5 z-50 flex size-14 items-center justify-center rounded-full bg-espresso text-cream shadow-xl ring-4 ring-saffron/30 transition-transform hover:scale-105 hover:bg-espresso/95 sm:right-6"
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open ? (
          <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-saffron text-espresso">
            <Sparkles className="size-2.5" />
          </span>
        ) : null}
      </button>
    </>
  );
}
