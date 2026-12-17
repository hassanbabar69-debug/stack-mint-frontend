import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import { Link } from "react-router";

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

function Command({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-2.5 font-mono text-sm text-teal-300">
      <span className="truncate">$ {text}</span>
      <button
        onClick={() => {
          navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        className="shrink-0 text-xs text-neutral-400 hover:text-teal-300"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const steps = [
  {
    title: "Create an account",
    body: "Sign up and sign in. Your scans are saved to your history so you can compare them later.",
  },
  {
    title: "Start your project locally",
    body: "Run your app the way you normally do, for example on http://localhost:3000. Use a development database, because the form tests submit real (fake) data.",
  },
  {
    title: "Run the StackMint agent",
    body: "Open a new terminal and run the command below. The agent connects to StackMint and prints a 6-character code. Keep this terminal open while you scan.",
    command: "npx stackmint-agent",
  },
  {
    title: "Start a scan",
    body: "Open the scan page, enter your localhost URL and the agent code, then click Analyze URL. A full scan takes one to three minutes.",
  },
  {
    title: "Read the AI report",
    body: "You get a health score, a ranked list of issues with causes and fixes, plus status, performance, API endpoints and form results. Forms filled with AI-generated data are marked AI.",
  },
  {
    title: "Ask and compare",
    body: "Ask the assistant follow-up questions, and open History to see how each URL changes from scan to scan.",
  },
];

const requirements = ["Node.js 18 or newer", "Google Chrome installed", "Your app running on localhost"];

const problems = [
  ["Agent not connected", "The agent is not running or was restarted. Start it again and use the new code."],
  ["Cannot reach server", "Check your internet connection and that the agent points to the right server."],
  ["Chrome not found", "Install Google Chrome. Lighthouse and the crawler both use it."],
  ["Form blocked by validation", "A required field could not be filled automatically. The result names the field."],
  ["Session expired", "Sign in again, then run the scan again."],
];

export default function How() {
  return (
    <div className="hero-background min-h-screen pt-14 pb-20 px-4">
      <motion.div variants={container} initial="hidden" animate="show" className="max-w-3xl mx-auto">
        <motion.div variants={fadeUp} className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-neutral-100 tracking-tight">How it works</h1>
          <p className="mt-3 text-neutral-400">From zero to your first AI health report in six steps.</p>
        </motion.div>

        <motion.div
          variants={fadeUp}
          className="rounded-2xl border border-teal-500/30 bg-linear-to-br from-teal-500/10 via-neutral-900 to-neutral-950 p-5 mb-8"
        >
          <p className="text-xs uppercase tracking-wider text-teal-400 mb-2">Requirements</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-neutral-300">
            {requirements.map((r) => (
              <li key={r}>✓ {r}</li>
            ))}
          </ul>
        </motion.div>

        <div className="flex flex-col gap-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              variants={fadeUp}
              className="flex gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 hover:border-teal-500/40 transition-colors"
            >
              <div className="h-9 w-9 shrink-0 grid place-items-center rounded-full bg-teal-400 text-neutral-950 font-bold">
                {i + 1}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-neutral-100">{s.title}</h2>
                <p className="mt-1 text-sm text-neutral-400 leading-relaxed">{s.body}</p>
                {s.command && <Command text={s.command} />}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div variants={fadeUp} className="mt-10">
          <h2 className="text-xl font-bold text-neutral-100 mb-3">Why an agent?</h2>
          <p className="text-sm text-neutral-400 leading-relaxed">
            StackMint runs on a server, and a server can never reach the localhost on your computer. The agent runs on
            your machine, opens a connection out to StackMint, and does the scanning locally. Only the results travel
            back. It refuses any address that is not localhost.
          </p>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-10">
          <h2 className="text-xl font-bold text-neutral-100 mb-3">Troubleshooting</h2>
          <div className="rounded-2xl border border-neutral-800 divide-y divide-neutral-800 overflow-hidden">
            {problems.map(([title, fix]) => (
              <div key={title} className="p-4 bg-neutral-900/60">
                <p className="text-sm font-semibold text-neutral-100">{title}</p>
                <p className="text-sm text-neutral-400 mt-1">{fix}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={fadeUp} className="mt-10 text-center">
          <Link
            to="/result"
            className="inline-block px-8 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 font-bold shadow-lg shadow-teal-500/20 transition-colors"
          >
            Start a scan
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}