"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, FileText, ChevronRight, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/auth/AuthProvider";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/database";

type NotesSidebarProps = {
  selectedNoteId: string | null;
  onSelectNote: (note: Note | null) => void;
  onNewNote: () => void;
};

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "Сейчас";
  if (diffMins < 60) return `${diffMins} мин`;
  if (diffHours < 24) return `${diffHours} ч`;
  if (diffDays < 7) return `${diffDays} д`;
  return date.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

export function NotesSidebar({
  selectedNoteId,
  onSelectNote,
  onNewNote,
}: NotesSidebarProps) {
  const { user, signOut } = useAuth();

  const { data: notes = [], isLoading, refetch } = useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const channel = supabase
      .channel("notes-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notes" },
        () => refetch()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  return (
    <aside
      className="flex h-full w-[260px] flex-col"
      style={{
        background: "var(--app-bg-secondary)",
        borderRight: "1px solid var(--app-separator)",
        paddingTop: "env(safe-area-inset-top)",
      }}
    >
      {/* Header */}
      <div
        className="flex h-11 items-center justify-between px-3"
        data-tauri-drag-region
      >
        <span
          className="text-[11px] font-semibold uppercase tracking-wider text-[var(--app-label-tertiary)]"
          style={{ letterSpacing: "0.06em" }}
        >
          Заметки
        </span>
        <button
          onClick={onNewNote}
          className="flex h-7 w-7 items-center justify-center rounded-[var(--app-radius-sm)] text-[var(--app-label-tertiary)] transition-colors hover:bg-[var(--app-fill)] hover:text-[var(--app-label)]"
          title="Новая заметка"
          aria-label="Новая заметка"
        >
          <Plus size={18} strokeWidth={2.5} />
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto px-2 py-1"
        style={{ borderTop: "1px solid var(--app-separator)" }}
      >
        {isLoading ? (
          <div
            className="py-12 text-center text-[15px] text-[var(--app-label-tertiary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            Загрузка…
          </div>
        ) : notes.length === 0 ? (
          <div
            className="py-12 text-center text-[15px] text-[var(--app-label-tertiary)]"
            style={{ letterSpacing: "-0.02em" }}
          >
            Нет заметок
          </div>
        ) : (
          <ul className="space-y-0.5">
            {notes.map((note) => (
              <li key={note.id}>
                <button
                  type="button"
                  onClick={() => onSelectNote(note)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[var(--app-radius-sm)] px-3 py-2.5 text-left transition-colors",
                    selectedNoteId === note.id
                      ? "bg-[var(--app-fill)]"
                      : "hover:bg-[var(--app-fill)]/60"
                  )}
                >
                  <FileText
                    size={16}
                    className="shrink-0 text-[var(--app-label-tertiary)]"
                    strokeWidth={2}
                  />
                  <div className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-[15px]",
                        selectedNoteId === note.id
                          ? "font-medium text-[var(--app-label)]"
                          : "text-[var(--app-label-secondary)]"
                      )}
                      style={{ letterSpacing: "-0.02em" }}
                    >
                      {note.title || "Без названия"}
                    </span>
                    <span
                      className="block truncate text-[13px] text-[var(--app-label-tertiary)]"
                      style={{ letterSpacing: "-0.01em" }}
                    >
                      {formatRelativeTime(note.updated_at)}
                    </span>
                  </div>
                  <ChevronRight
                    size={14}
                    className="shrink-0 text-[var(--app-label-tertiary)]"
                    strokeWidth={2.5}
                  />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer */}
      <div
        className="border-t px-3 py-2.5"
        style={{ borderColor: "var(--app-separator)" }}
      >
        <p
          className="truncate text-[12px] text-[var(--app-label-tertiary)]"
          style={{ letterSpacing: "-0.01em" }}
          title={user?.email ?? ""}
        >
          {user?.email}
        </p>
        <button
          type="button"
          onClick={() => signOut()}
          className="mt-1.5 flex w-full items-center gap-2 rounded-[var(--app-radius-sm)] px-2.5 py-2 text-[15px] text-[var(--app-label-secondary)] transition-colors hover:bg-[var(--app-fill)]/60 hover:text-[var(--app-label)]"
          style={{ letterSpacing: "-0.02em" }}
        >
          <LogOut size={16} strokeWidth={2} />
          Выйти
        </button>
      </div>
    </aside>
  );
}
