import { motion, type Variants } from "framer-motion";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const container: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

const Home = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  function handleGetStarted() {
    if (loading) return;

    if (user) {
      navigate("/result");
    } else {
      navigate("/signin", { state: { from: "/result" } });
    }
  }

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
              Audit Your Localhost App, Test APIs and Forms, and Get AI Fixes in{" "}
              <span className="bg-linear-to-r from-teal-300 to-teal-500 bg-clip-text text-transparent">
                Seconds
              </span>.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base md:text-lg text-neutral-400 max-w-2xl mx-auto"
            >
              Inspect active forms, scan backend API endpoints, analyze website
              performance, and get AI-powered insights for your next project.
            </motion.p>
          </div>

          <motion.div
            variants={fadeUp}
            className="flex flex-col sm:flex-row gap-4 mt-10"
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGetStarted}
              disabled={loading}
              className="px-8 py-4 rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 font-bold shadow-lg shadow-teal-500/20 transition-colors disabled:opacity-60"
            >
              Get Started →
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/how")}
              className="px-8 py-4 rounded-xl border border-neutral-700 bg-neutral-900 hover:border-teal-400 text-neutral-100 font-semibold transition-colors"
            >
              Read Docs
            </motion.button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-5 w-full"
          >
            {[
              {
                icon: "⚡",
                title: "Performance",
                description: "Analyze your website speed and performance.",
              },
              {
                icon: "🔍",
                title: "API Testing",
                description: "Discover and test your website API endpoints.",
              },
              {
                icon: "🤖",
                title: "AI Analysis",
                description: "Get intelligent insights and suggestions.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-teal-500/20 bg-neutral-900/70 p-6 text-center hover:border-teal-400/50 transition-colors"
              >
                <div className="text-3xl mb-4">{item.icon}</div>

                <h3 className="text-lg font-bold text-neutral-100 mb-2">
                  {item.title}
                </h3>

                <p className="text-sm text-neutral-400">
                  {item.description}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Home;