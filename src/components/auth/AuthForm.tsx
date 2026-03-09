"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

type AuthMode = "signIn" | "signUp";

export function AuthForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("signIn");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      if (mode === "signUp") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage({ type: "success", text: "Проверьте почту для подтверждения" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Произошла ошибка",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{ background: "var(--app-bg)" }}
    >
      <div className="w-full max-w-[400px]">
        <h1
          className="mb-2 text-[34px] font-semibold tracking-tight text-[var(--app-label)]"
          style={{ letterSpacing: "-0.04em", lineHeight: 1.1 }}
        >
          Заметки
        </h1>
        <p
          className="mb-10 text-[17px] text-[var(--app-label-secondary)]"
          style={{ letterSpacing: "-0.022em" }}
        >
          Войдите, чтобы синхронизировать заметки между устройствами.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-[13px] font-medium text-[var(--app-label-tertiary)]"
            >
              Адрес электронной почты
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-[var(--app-radius)] border-0 px-4 py-3 text-[17px] text-[var(--app-label)] placeholder-[var(--app-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--app-blue)]"
              style={{ background: "var(--app-bg-tertiary)" }}
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-[13px] font-medium text-[var(--app-label-tertiary)]"
            >
              Пароль
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === "signIn" ? "current-password" : "new-password"}
              className="w-full rounded-[var(--app-radius)] border-0 px-4 py-3 text-[17px] text-[var(--app-label)] placeholder-[var(--app-label-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--app-blue)]"
              style={{ background: "var(--app-bg-tertiary)" }}
              placeholder="••••••••"
            />
          </div>

          {message && (
            <p
              className="text-[15px]"
              style={{
                color: message.type === "success" ? "#30d158" : "#ff453a",
              }}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-[var(--app-radius)] py-3 text-[17px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ background: "var(--app-blue)" }}
          >
            {loading ? "Вход…" : mode === "signIn" ? "Войти" : "Создать аккаунт"}
          </button>
        </form>

        <p
          className="mt-8 text-center text-[15px] text-[var(--app-label-secondary)]"
          style={{ letterSpacing: "-0.02em" }}
        >
          {mode === "signIn" ? (
            <>
              Нет аккаунта?{" "}
              <button
                type="button"
                onClick={() => setMode("signUp")}
                className="font-medium text-[var(--app-blue)] hover:underline"
              >
                Зарегистрироваться
              </button>
            </>
          ) : (
            <>
              Уже есть аккаунт?{" "}
              <button
                type="button"
                onClick={() => setMode("signIn")}
                className="font-medium text-[var(--app-blue)] hover:underline"
              >
                Войти
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
