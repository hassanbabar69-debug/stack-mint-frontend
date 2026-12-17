import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import Loading from "./loading";
import ReactMarkdown from "react-markdown";
import { useNavigate } from "react-router";

import { useAuth, API } from "../context/AuthContext";
import AiReport, { type Analysis } from "../components/AiReport";

interface Message {
  role: "user" | "ai";
  text: string;
}

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const mdComponents = {
  h1: ({ children }: any) => (
    <h3 className="text-base font-semibold text-neutral-100 mt-3 mb-1">
      {children}
    </h3>
  ),
  h2: ({ children }: any) => (
    <h3 className="text-base font-semibold text-neutral-100 mt-3 mb-1">
      {children}
    </h3>
  ),
  h3: ({ children }: any) => (
    <h4 className="text-sm font-semibold text-neutral-100 mt-3 mb-1">
      {children}
    </h4>
  ),
  p: ({ children }: any) => (
    <p className="text-sm text-neutral-300 leading-relaxed mb-2">
      {children}
    </p>
  ),
  ul: ({ children }: any) => (
    <ul className="list-disc pl-5 space-y-1 mb-2 text-sm text-neutral-300">
      {children}
    </ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal pl-5 space-y-1 mb-2 text-sm text-neutral-300">
      {children}
    </ol>
  ),
  strong: ({ children }: any) => (
    <strong className="font-semibold text-neutral-100">
      {children}
    </strong>
  ),
  code: ({ children }: any) => (
    <code className="bg-neutral-800 text-teal-300 px-1 py-0.5 rounded text-xs font-mono">
      {children}
    </code>
  ),
  pre: ({ children }: any) => (
    <pre className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 overflow-x-auto text-xs my-2">
      {children}
    </pre>
  ),
};

const Avatar = () => (
  <div className="h-7 w-7 shrink-0 rounded-full bg-linear-to-br from-teal-300 to-teal-600 grid place-items-center text-[11px] font-bold text-neutral-950 shadow-md shadow-teal-500/30">
    AI
  </div>
);

const TypingDots = () => (
  <div className="flex gap-1 py-1.5">
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        className="h-1.5 w-1.5 rounded-full bg-teal-400"
        animate={{
          y: [0, -4, 0],
          opacity: [0.4, 1, 0.4],
        }}
        transition={{
          duration: 0.9,
          repeat: Infinity,
          delay: i * 0.15,
        }}
      />
    ))}
  </div>
);

const Result = () => {
  const navigate = useNavigate();
  const { user, loading, setUser } = useAuth();
  const cardClass =
    "rounded-2xl border border-teal-500/30 bg-linear-to-r from-teal-500/15 via-neutral-900 to-neutral-950 p-5 shadow-lg shadow-black/30 transition-colors hover:border-teal-400/60";

  const [url, setUrl] = useState("");
  const [agentid, setAgentid] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
const [loginPassword, setLoginPassword] = useState("");
  const [error, setError] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);

  const chatBoxRef = useRef<HTMLDivElement>(null);

  function checkforurl(value: string) {
    try {
      const check = value.startsWith("http")
        ? value
        : `http://${value}`;

      const parsedUrl = new URL(check);

      return parsedUrl.hostname === "localhost";
    } catch {
      return false;
    }
  }

  const submithandler = async ({
  url,
  agentCode,
  login,
}: {
  url: string;
  agentCode: string;
  login?: { email: string; password: string };
}) => {
  const response = await fetch(`${API}/scan`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, agentCode, login }),
  });

    if (response.status === 401) {
      throw new Error("SESSION_EXPIRED");
    }

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error || "Scan failed");
    }

    return response.json();
  };

  const mutation = useMutation({
    mutationFn: submithandler,

    onSuccess: (data) => {
      setAnalysis(data.analysis ?? null);
      setResult(data.result);
      setSessionId(data.sessionid);
      setMessages([
        {
          role: "ai",
          text: data.answer || "Your scan is complete.",
        },
      ]);
    },

    onError: (err: Error) => {
      if (err.message === "SESSION_EXPIRED") {
        setUser(null);
        navigate("/signin", { state: { from: "/result" } });
      }
    },
  });

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!sessionId) {
        throw new Error("No active scan session.");
      }

      const response = await fetch(`${API}/chat`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionid: sessionId,
          message,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error || "Chat failed");
      }

      return response.json();
    },

    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.reply || "No response received.",
        },
      ]);
    },

    onError: (error: Error) => {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: error.message || "Something went wrong.",
        },
      ]);
    },
  });

  useEffect(() => {
    const el = chatBoxRef.current;

    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, chatMutation.isPending]);

  function handle() {
    setError(false);
    setAnalysis(null);

    if (loading) return;

    if (!user) {
      navigate("/signin", { state: { from: "/result" } });
      return;
    }

    if (!checkforurl(url) || !agentid.trim()) {
      setError(true);
      return;
    }

    try {
      const full = url.startsWith("http")
        ? url
        : `http://${url}`;

      const parsedUrl = new URL(full);
      parsedUrl.protocol = "http:";

      setResult(null);
      setMessages([]);
      setSessionId(null);

     mutation.mutate({
  url: parsedUrl.toString(),
  agentCode: agentid.trim().toUpperCase(),
  login: loginEmail.trim() && loginPassword ? { email: loginEmail.trim(), password: loginPassword } : undefined,
});
    } catch {
      setError(true);
    }
  }

  function sendChat(text: string) {
    const trimmed = text.trim();

    if (!trimmed || !sessionId || chatMutation.isPending) {
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: trimmed,
      },
    ]);

    chatMutation.mutate(trimmed);
  }

  function handleChatSend() {
    if (!chatInput.trim() || chatMutation.isPending) {
      return;
    }

    sendChat(chatInput);
    setChatInput("");
  }

  function resetScan() {
    setUrl("");
    setAgentid("");
    setResult(null);
    setSessionId(null);
    setLoginEmail("");
    setLoginPassword("");
    setMessages([]);
    setChatInput("");
    setAnalysis(null);
    setError(false);
    mutation.reset();
    chatMutation.reset();

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const status = result?.status ?? {};
  const performance =
    result?.performance ?? result?.perfomance ?? {};
  const api = result?.api ?? [];
  const forms = result?.forms ?? [];

  return (
    <div className="hero-background min-h-screen pt-12 pb-20">
      <div className="flex flex-col items-center max-w-5xl mx-auto px-4">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex flex-col items-center w-full"
        >
          <motion.span
            variants={fadeUp}
            className="inline-block px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-medium tracking-wide mb-8"
          >
            ✨ Powered by StackMint Engine
          </motion.span>

          <div className="max-w-4xl flex flex-col gap-6 text-center">
            <motion.h1
              variants={fadeUp}
              className="text-4xl md:text-6xl font-extrabold text-neutral-100 tracking-tight"
            >
              Audit Your Site, Test APIs, and Discover Your Brand Vibe in{" "}
              <span className="bg-linear-to-r from-teal-300 to-teal-500 bg-clip-text text-transparent">
                Seconds
              </span>.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base md:text-lg text-neutral-400 max-w-2xl mx-auto"
            >
              Paste your localhost URL to inspect active forms, scan backend
              API endpoints, analyze website performance, and get AI-powered
              insights for your next project.
            </motion.p>
          </div>

          <motion.div
            variants={fadeUp}
            className="flex flex-col gap-3 w-full max-w-xl mx-auto pt-4 mt-8"
          >
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://localhost:8000"
              disabled={mutation.isPending}
              className="w-full h-12 px-4 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)] transition-shadow disabled:opacity-50"
            />

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={agentid}
                onChange={(e) => setAgentid(e.target.value)}
                placeholder="Agent code (shown in your agent terminal)"
                disabled={mutation.isPending}
                className="w-full h-12 px-4 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)] transition-shadow disabled:opacity-50"
              />

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handle}
                disabled={mutation.isPending}
                className="w-full sm:w-auto h-12 px-6 whitespace-nowrap rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 font-semibold shadow-lg shadow-teal-500/20 disabled:opacity-50"
              >
                {mutation.isPending ? "Analyzing..." : "Analyze URL"}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-red-400 mt-5 font-semibold text-center"
            >
              Enter a valid localhost URL (e.g. localhost:8000) and your agent code.
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {mutation.isPending && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.92, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8 w-full max-w-md mx-4"
              >
                <h2 className="text-neutral-100 text-xl font-bold text-center mb-2">
                  Analyzing {url}
                </h2>

                <p className="text-neutral-400 text-sm text-center mb-8">
                  This usually takes 30-60 seconds.
                </p>

                <Loading isloading={mutation.isPending} />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {mutation.isError && (mutation.error as Error).message !== "SESSION_EXPIRED" && (
          <p className="text-red-400 mt-6 text-center">
            {(mutation.error as Error).message}
          </p>
        )}
 {/* <details className="group rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-3">
  <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm text-neutral-300">
    <span>
      Scan as a logged-in user <span className="text-neutral-500">(optional)</span>
    </span>
    <span className="text-teal-400 transition-transform group-open:rotate-180">▾</span>
  </summary>
  <p className="mt-3 text-xs text-neutral-500">
    Use a test account of your own app. It is used for this scan only and is never stored.
  </p>
  <div className="mt-3 flex flex-col sm:flex-row gap-3">
    <input
      type="text"
      value={loginEmail}
      onChange={(e) => setLoginEmail(e.target.value)}
      placeholder="Test account email"
      autoComplete="off"
      className="w-full h-11 px-4 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-400"
    />
    <input
      type="password"
      value={loginPassword}
      onChange={(e) => setLoginPassword(e.target.value)}
      placeholder="Test account password"
      autoComplete="new-password"
      className="w-full h-11 px-4 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-400"
    />
  </div>
</details>
{result?.authenticated && (
  <p className="mt-10 text-center text-sm text-teal-300">Scanned as a logged-in user</p>
)}
{result?.protectedPages?.length > 0 && !result?.authenticated && (
  <div className="mt-10 w-full max-w-4xl rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
    {result.protectedPages.length} page(s) require login and were not tested: {result.protectedPages.join(", ")}. Add a
    test account to include them.
  </div>
)} */}
        {mutation.isSuccess && result && (
          <>
            <motion.div
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 items-start gap-6 w-full max-w-4xl mt-16"
            >
              <motion.div
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={cardClass}
              >
                <p className="text-xl font-bold text-neutral-100">
                  Status
                </p>

                <details className="group mt-4">
                  <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                            status.isUp ? "bg-teal-400" : "bg-red-400"
                          }`}
                        />
                        <span
                          className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                            status.isUp ? "bg-teal-400" : "bg-red-500"
                          }`}
                        />
                      </span>

                      <p
                        className={`font-bold font-mono ${
                          status.isUp ? "text-teal-400" : "text-red-400"
                        }`}
                      >
                        {status.isUp ? "Online" : "Down"}
                      </p>
                    </div>

                    <span className="text-teal-400 text-sm transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>

                  <div className="mt-3 pt-3 border-t border-teal-500/20 flex flex-col gap-2 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Status code</span>
                      <span className="font-semibold text-teal-400">
                        {status.statusCode ?? "-"}
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-neutral-400">Response time</span>
                      <span className="font-semibold text-teal-400">
                        {status.responseTimeMs ?? "-"} ms
                      </span>
                    </div>
                  </div>
                </details>
              </motion.div>

              <motion.div
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={cardClass}
              >
                <p className="text-xl font-bold text-neutral-100">
                  Performance
                </p>

                <details className="group mt-4">
                  <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <p
                      className={`font-bold font-mono ${
                        performance.performance > 65
                          ? "text-teal-400"
                          : "text-red-400"
                      }`}
                    >
                      Score {Math.round(performance.performance ?? 0)}
                    </p>

                    <span className="text-teal-400 text-sm transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>

                  <div className="mt-3 pt-3 border-t border-teal-500/20 flex flex-col gap-2 font-mono text-sm">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">FCP</span>
                      <span className="font-semibold text-teal-400">
                        {Math.round(performance.firstContentfulPaint ?? 0)} ms
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-neutral-400">LCP</span>
                      <span className="font-semibold text-teal-400">
                        {Math.round(performance.largestContentfulPaint ?? 0)} ms
                      </span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-neutral-400">TBT</span>
                      <span className="font-semibold text-teal-400">
                        {Math.round(performance.totalBlockingTime ?? 0)} ms
                      </span>
                    </div>
                  </div>
                </details>
              </motion.div>

              <motion.div
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={cardClass}
              >
                <p className="text-xl font-bold text-neutral-100">
                  API Endpoints
                </p>

                <details className="group mt-4">
                  <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <p className="font-bold font-mono text-teal-400">
                      {api.length} Tests Done
                    </p>

                    <span className="text-teal-400 text-sm transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>

                  <div className="mt-3 pt-3 border-t border-teal-500/20 flex flex-col gap-2 max-h-64 overflow-y-auto">
                    {api.map((item: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 text-sm font-mono"
                      >
                        <span className="text-neutral-300 truncate">
                          {(() => {
                            try {
                              return new URL(item.endpoint).pathname;
                            } catch {
                              return item.endpoint ?? "-";
                            }
                          })()}
                        </span>

                        <span
                          className={`font-semibold ${
                            item.ok ? "text-teal-400" : "text-red-400"
                          }`}
                        >
                          {item.statusCode ?? "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                </details>
              </motion.div>

              <motion.div
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className={cardClass}
              >
                <p className="text-xl font-bold text-neutral-100">
                  Forms
                </p>

                <details className="group mt-4">
                  <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                    <p className="font-bold font-mono text-teal-400">
                      {forms.length} Forms Checked
                    </p>

                    <span className="text-teal-400 text-sm transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>

                  <div className="mt-3 pt-3 border-t border-teal-500/20 flex flex-col gap-2 max-h-64 overflow-y-auto">
                    {forms.map((item: any, i: number) => (
                      
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 text-sm font-mono"
                      >
                        <span className="text-neutral-300 truncate">
                          {item.method}{" "}
                          {(() => {
                            try {
                              return item.action?.startsWith("http")
                                ? new URL(item.action).pathname
                                : item.action ?? "-";
                            } catch {
                              return item.action ?? "-";
                            }
                          })()}
                        </span>
                        {item.filledBy === "ai" && (
  <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300">AI</span>
)}

                        <span
                          className={`font-semibold ${
                            item.ok ? "text-teal-400" : "text-red-400"
                          }`}
                        >
                          {item.statusCode ?? "-"}
                        </span>
                        
                      </div>
                    ))}
                  </div>
                </details>
              </motion.div>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={resetScan}
              className="mt-8 px-6 py-3 rounded-xl border border-teal-500/30 bg-neutral-900 text-teal-300 hover:bg-teal-500/10 font-semibold transition-colors"
            >
              ← Scan Another Website
            </motion.button>
          </>
        )}

        {messages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.6,
              ease: "easeOut",
              delay: 0.3,
            }}
            className="w-full max-w-4xl mt-10 flex flex-col gap-5"
          >
            <AiReport analysis={analysis} fallback={messages[0]?.text} />

            <div className="relative overflow-hidden rounded-2xl border border-teal-500/20 bg-linear-to-br from-neutral-900 via-neutral-900 to-teal-500/10 shadow-xl shadow-black/30">
              <div className="absolute -bottom-20 -left-16 h-48 w-48 rounded-full bg-teal-400/10 blur-3xl pointer-events-none" />

              <div className="relative flex items-center justify-between px-5 py-4 border-b border-neutral-800/80">
                <div className="flex items-center gap-3">
                  <Avatar />

                  <div>
                    <p className="text-sm font-semibold text-neutral-100 leading-tight">
                      StackMint AI
                    </p>

                    <p className="text-xs text-neutral-500">
                      Ask follow-up questions
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-teal-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
                  </span>
                  Online
                </div>
              </div>

              <div
                ref={chatBoxRef}
                className="relative max-h-80 min-h-32 overflow-y-auto px-5 py-4 flex flex-col gap-4"
              >
                {messages.length === 1 && !chatMutation.isPending && (
                  <div className="flex flex-col gap-3">
                    <p className="text-sm text-neutral-500">
                      Ask anything about this scan, or try one of these:
                    </p>

                    <div className="flex flex-wrap gap-2">
                     {(analysis?.followUps?.length
  ? analysis.followUps
  : ["How do I fix the failing forms?", "Is my performance good?", "What should I fix first?"]
).map((q) => (
                        <motion.button
                          key={q}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => sendChat(q)}
                          disabled={chatMutation.isPending || !sessionId}
                          className="text-xs px-3 py-1.5 rounded-full border border-teal-500/30 bg-teal-500/5 text-teal-300 hover:bg-teal-500/15 disabled:opacity-40"
                        >
                          {q}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.slice(1).map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{
                      opacity: 0,
                      y: 12,
                      scale: 0.98,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    transition={{
                      duration: 0.3,
                    }}
                    className={`flex gap-2.5 ${
                      msg.role === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    {msg.role === "ai" && <Avatar />}

                    <div
                      className={`max-w-[85%] px-4 py-2.5 ${
                        msg.role === "user"
                          ? "rounded-2xl rounded-br-md bg-linear-to-br from-teal-300 to-teal-500 text-neutral-950 text-sm font-medium shadow-md shadow-teal-500/20"
                          : "rounded-2xl rounded-bl-md bg-neutral-800/80 border border-neutral-700/60"
                      }`}
                    >
                      {msg.role === "ai" ? (
                        <ReactMarkdown components={mdComponents}>
                          {msg.text}
                        </ReactMarkdown>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </motion.div>
                ))}

                {chatMutation.isPending && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: 8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    className="flex gap-2.5"
                  >
                    <Avatar />

                    <div className="rounded-2xl rounded-bl-md bg-neutral-800/80 border border-neutral-700/60 px-4 py-2">
                      <TypingDots />
                    </div>
                  </motion.div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleChatSend();
                }}
                className="relative flex items-center gap-2 px-4 py-3 border-t border-neutral-800/80 bg-neutral-950/40"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about this scan..."
                  disabled={!sessionId || chatMutation.isPending}
                  className="flex-1 h-11 px-4 rounded-full bg-neutral-800/70 border border-neutral-700 text-neutral-100 placeholder-neutral-500 text-sm focus:outline-none focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)] transition-shadow disabled:opacity-50"
                />

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  disabled={
                    chatMutation.isPending ||
                    !chatInput.trim() ||
                    !sessionId
                  }
                  className="h-11 w-11 shrink-0 rounded-full bg-teal-400 hover:bg-teal-300 text-neutral-950 text-lg font-bold shadow-lg shadow-teal-500/25 disabled:opacity-40"
                  aria-label="Send"
                >
                  ↑
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Result;