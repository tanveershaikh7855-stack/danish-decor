"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Flower2, Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local first."
      );
      return;
    }

    setPending(true);
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        if (authError.message.toLowerCase().includes("invalid login credentials")) {
          setError("Incorrect email or password. Please try again.");
        } else {
          setError(authError.message);
        }
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Could not reach the login service. Please check your connection.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md overflow-hidden !rounded-3xl">
        <div className="border-b border-line bg-gradient-to-br from-primary-soft to-accent-soft p-8 pb-6 text-center">
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
            <Flower2 size={26} />
          </span>
          <h1 className="font-display text-2xl font-semibold text-ink">
            Admin Login
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Sign in to manage your website content.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-8">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@example.com"
              className="input"
            />
          </div>

          <div>
            <label htmlFor="password" className="label">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="input !pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl border border-danger/25 bg-danger/5 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="btn btn-primary btn-lg w-full"
          >
            {pending ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <Lock size={16} />
                Sign In
              </>
            )}
          </button>

          <p className="text-center text-xs leading-relaxed text-ink-soft">
            Need an account? Create the admin user in the Supabase Dashboard
            (Authentication → Users → Add user), then sign in here.
          </p>

          <Link
            href="/"
            className="block text-center text-sm font-medium text-primary hover:underline"
          >
            ← Back to website
          </Link>
        </form>
      </div>
    </div>
  );
}