import { useState, type FormEvent } from "react";
import { Link, useSearch } from "wouter";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { BrandMark } from "@/components/layout/AppLayout";

type Mode = "login" | "signup";

// Only allow returning to a path inside this app.
function safeNext(search: string) {
  const next = new URLSearchParams(search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/learn";
}

const inputClass =
  "h-11 w-full rounded-[9px] border border-[#d9dce6] bg-white px-3.5 text-[15px] text-[#202230] outline-none transition placeholder:text-[#a4a8b4] focus:border-[#4164ae] focus:ring-[3px] focus:ring-[#d6def1]";

function AuthPage({ mode }: { mode: Mode }) {
  const { login, signup } = useAuth();
  const search = useSearch();
  const next = safeNext(search);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === "signup";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (isSignup && !name.trim()) return setError("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Please enter a valid email address.");
    if (!password) return setError("Please enter your password.");
    if (isSignup && password.length < 8) return setError("Password must be at least 8 characters.");
    setSubmitting(true);
    try {
      // On success the router sends the learner on to `next` automatically.
      if (isSignup) await signup({ name: name.trim(), email: email.trim(), password });
      else await login({ email: email.trim(), password });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  };

  const otherHref = `${isSignup ? "/login" : "/signup"}${next !== "/learn" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="oui-noise flex min-h-[100dvh] bg-[#f6f7fa]">
      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden bg-[#303452] p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <BrandMark />
          <span className="oui-display text-[18px] font-semibold tracking-[-0.02em]">OUIinvest</span>
        </div>
        <div className="relative z-10">
          <img
            src={`${import.meta.env.BASE_URL}figmaAssets/investing-hero.png`}
            alt=""
            className="mx-auto mb-8 w-[78%] max-w-[380px] drop-shadow-[0_24px_40px_rgba(0,0,0,0.25)]"
          />
          <h2 className="oui-display text-[30px] font-semibold leading-[1.2] tracking-[-0.02em]">
            Learn the language of money, one lesson at a time.
          </h2>
          <p className="mt-3 max-w-[440px] text-[15px] leading-[1.6] text-[#c9cde0]">
            Your lessons, streaks and chapter progress are saved to your account, so you can pick up where you left off on any device.
          </p>
        </div>
        <p className="text-[13px] text-[#9fa4bd]">Practice with virtual money only. Not financial advice.</p>
      </aside>

      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <BrandMark />
            <span className="oui-display text-[18px] font-semibold tracking-[-0.02em] text-[#2f3345]">OUIinvest</span>
          </div>

          <h1 className="oui-display text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#202230]">
            {isSignup ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-[15px] text-[#5f6575]">
            {isSignup ? "Start your learning path and save your progress." : "Log in to continue your learning path."}
          </p>

          <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate data-testid={`form-${mode}`}>
            {isSignup && (
              <div>
                <label htmlFor="name" className="mb-1.5 block text-[14px] font-medium text-[#383b48]">Name</label>
                <input
                  id="name"
                  className={inputClass}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                  maxLength={80}
                  placeholder="Jane Doe"
                  data-testid="input-name"
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[14px] font-medium text-[#383b48]">Email</label>
              <input
                id="email"
                type="email"
                className={inputClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                placeholder="you@example.com"
                data-testid="input-email"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[14px] font-medium text-[#383b48]">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className={`${inputClass} pr-11`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  minLength={isSignup ? 8 : undefined}
                  placeholder={isSignup ? "At least 8 characters" : "Your password"}
                  data-testid="input-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-[#7e8290] hover:text-[#303452]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 rounded-[9px] border border-[#f1c9c1] bg-[#fdf1ee] px-3 py-2.5 text-[14px] text-[#a3412c]" data-testid="text-auth-error">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="oui-button flex h-11 w-full items-center justify-center gap-2 rounded-[9px] bg-[#4164ae] text-[15px] font-semibold text-white transition hover:bg-[#506fba] disabled:cursor-wait disabled:opacity-80"
              data-testid="button-submit-auth"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSignup ? "Create account" : "Log in"}
            </button>
          </form>

          <p className="mt-6 text-center text-[14px] text-[#5f6575]">
            {isSignup ? "Already have an account? " : "New to OUIinvest? "}
            <Link href={otherHref} className="font-semibold text-[#4164ae] hover:underline" data-testid="link-switch-auth">
              {isSignup ? "Log in" : "Create an account"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

export const Login = () => <AuthPage mode="login" />;
export const Signup = () => <AuthPage mode="signup" />;
