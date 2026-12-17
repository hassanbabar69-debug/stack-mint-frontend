import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth, API } from "../context/AuthContext";

const inputClass =
  "w-full h-12 px-4 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-teal-400 focus:shadow-[0_0_0_3px_rgba(45,212,191,0.15)] transition-shadow";

export default function AuthPage({ mode }: { mode: "signin" | "signup" }) {
  const isSignup = mode === "signup";
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  const from = (location.state as { from?: string } | null)?.from ?? "/result";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API}/auth/${mode}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isSignup ? { name, email, password } : { email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Something went wrong");
      return data;
    },
    onSuccess: (data) => {
      setUser(data.user);
      navigate(from, { replace: true });
    },
  });

  return (
    <div className="hero-background min-h-screen flex items-start justify-center pt-20 px-4">
      <motion.form
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        onSubmit={(e) => {
          e.preventDefault();
          mutation.mutate();
        }}
        className="w-full max-w-md rounded-2xl border border-teal-500/30 bg-linear-to-br from-teal-500/10 via-neutral-900 to-neutral-950 p-8 shadow-xl shadow-black/30 flex flex-col gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            {isSignup ? "Sign up to save your scan history." : "Sign in to see your scan history."}
          </p>
        </div>

        {isSignup && (
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
            required
            className={inputClass}
          />
        )}

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
          className={inputClass}
        />

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          minLength={6}
          className={inputClass}
        />

        {mutation.isError && (
          <p className="text-sm text-red-400">{(mutation.error as Error).message}</p>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={mutation.isPending}
          className="h-12 rounded-xl bg-teal-400 hover:bg-teal-300 text-neutral-950 font-semibold shadow-lg shadow-teal-500/20 disabled:opacity-50"
        >
          {mutation.isPending ? "Please wait..." : isSignup ? "Sign up" : "Sign in"}
        </motion.button>

        <p className="text-sm text-neutral-400 text-center">
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <Link
            to={isSignup ? "/signin" : "/signup"}
            state={location.state}
            className="text-teal-400 hover:text-teal-300"
          >
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </motion.form>
    </div>
  );
}