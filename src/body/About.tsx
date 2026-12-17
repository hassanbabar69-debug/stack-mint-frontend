import { motion, type Variants } from "framer-motion";
import { Link } from "react-router";

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
};

const features = [
  { title: "Automatic discovery", text: "Finds your pages and endpoints on its own. No endpoint list to maintain." },
  { title: "Real form testing", text: "Fills and submits your forms with realistic test data and reports what the server returns." },
  { title: "Performance audit", text: "Measures load speed and Core Web Vitals so slow pages stand out." },
  { title: "AI health report", text: "A health score with ranked issues, their likely causes and how to fix them." },
  { title: "Scan history", text: "Every scan is saved, so you can see what improved and what regressed." },
  { title: "Ask follow-ups", text: "Chat about any report and get answers based on your own scan data." },
];

const safety = [
  { title: "Local-only scanning", text: "Scans run on your own machine and only against localhost." },
  { title: "Test data only", text: "Forms are submitted with generated data. Use a development database." },
  { title: "Your credentials stay private", text: "Account passwords are hashed. A test account you provide is used for one scan and never stored." },
];

const requirements = [
  "Node.js 18 or newer",
  "Google Chrome installed",
  "Your app running on localhost",
  "An internet connection",
];

const team = [
  { name: "Hassan", role: "Team Lead" },
  { name: "Azan", role: "Developer" },
  { name: "Kinza", role: "Developer" },
  { name: "Arooj", role: "Developer" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.section variants={fadeUp} className="mt-14">
      <h2 className="text-2xl font-bold text-neutral-100 mb-5">{title}</h2>
      {children}
    </motion.section>
  );
}

export default function About() {
  return (
    <div className="hero-background min-h-screen pt-14 pb-20 px-4">
      <motion.div variants={container} initial="hidden" animate="show" className="max-w-4xl mx-auto">
        <motion.div variants={fadeUp} className="text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-neutral-100 tracking-tight">
            About{" "}
            <span className="bg-linear-to-r from-teal-300 to-teal-500 bg-clip-text text-transparent">StackMint</span>
          </h1>
          <p className="mt-4 text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            StackMint is an AI-powered testing assistant that checks the health of your web application: pages, APIs,
            forms and performance, with every problem explained in plain language.
          </p>
        </motion.div>

        <Section title="What it does">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-teal-500/20 bg-linear-to-br from-teal-500/10 via-neutral-900 to-neutral-950 p-5 hover:border-teal-400/50 transition-colors"
              >
                <p className="font-bold text-neutral-100">{f.title}</p>
                <p className="text-sm text-neutral-400 mt-1 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Built for developers">
          <p className="text-neutral-400 leading-relaxed">
            Testing a web app by hand means clicking every page, filling every form, calling every endpoint and then
            reading raw status codes. StackMint does that work in minutes and tells you what is wrong and what to fix
            first. Run it while you build, before each release, or after every change to catch regressions early.
          </p>
        </Section>

        <Section title="Privacy and safety">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {safety.map((s) => (
              <div key={s.title} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5">
                <p className="font-bold text-neutral-100">{s.title}</p>
                <p className="text-sm text-neutral-400 mt-1 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Requirements">
          <ul className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-neutral-300">
            {requirements.map((r) => (
              <li key={r} className="flex items-center gap-2">
                <span className="text-teal-400">✓</span>
                {r}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Team">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {team.map((t) => (
              <div key={t.name} className="rounded-2xl border border-neutral-800 bg-neutral-900/70 p-5 text-center">
                <div className="mx-auto mb-3 h-12 w-12 grid place-items-center rounded-full bg-linear-to-br from-teal-300 to-teal-600 text-lg font-bold text-neutral-950">
                  {t.name[0]}
                </div>
                <p className="font-bold text-neutral-100">{t.name}</p>
                <p className="text-sm text-neutral-400">{t.role}</p>
              </div>
            ))}
          </div>
        </Section>

        <motion.div variants={fadeUp} className="mt-14 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/result"
            className="px-8 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 font-bold text-center shadow-lg shadow-teal-500/20 transition-colors"
          >
            Start scanning
          </Link>
          <Link
            to="/how"
            className="px-8 py-3 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-teal-400 text-neutral-100 font-semibold text-center transition-colors"
          >
            How it works
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}