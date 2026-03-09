"use client";

import { AuthProvider, useAuth } from "@/components/auth/AuthProvider";
import { AuthForm } from "@/components/auth/AuthForm";
import { NotesLayout } from "@/components/notes/NotesLayout";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ background: "var(--app-bg)" }}
      >
        <div
          className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--app-separator)] border-t-[var(--app-blue)]"
        />
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return <NotesLayout />;
}

export default function Home() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
