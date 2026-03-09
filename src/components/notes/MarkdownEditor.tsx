"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Trash2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import type { Note } from "@/types/database";

type MarkdownEditorProps = {
  note: Note | null;
  onNoteUpdate?: (note: Note) => void;
  onNoteDeleted?: () => void;
};

export function MarkdownEditor({ note, onNoteUpdate, onNoteDeleted }: MarkdownEditorProps) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [preview, setPreview] = useState(true);
  const queryClient = useQueryClient();
  const hasUserEdited = useRef(false);

  const deleteNote = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("notes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      onNoteDeleted?.();
    },
  });

  useEffect(() => {
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    hasUserEdited.current = false;
  }, [note?.id, note?.title, note?.content]);

  const updateNote = useMutation({
    mutationFn: async ({
      id,
      title: newTitle,
      content: newContent,
    }: {
      id: string;
      title: string;
      content: string;
    }) => {
      const { data, error } = await supabase
        .from("notes")
        .update({ title: newTitle, content: newContent, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      onNoteUpdate?.(data);
    },
  });

  useEffect(() => {
    if (!note?.id || !hasUserEdited.current) return;
    const timeoutId = setTimeout(() => {
      updateNote.mutate({ id: note.id, title, content });
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [title, content, note?.id]);

  if (!note) {
    return (
      <div
        className="flex flex-1 flex-col items-center justify-center"
        style={{ background: "var(--app-bg)" }}
      >
        <p
          className="text-[17px] text-[var(--app-label-tertiary)]"
          style={{ letterSpacing: "-0.022em" }}
        >
          Выберите заметку или создайте новую
        </p>
      </div>
    );
  }

  const handleDelete = () => {
    if (!window.confirm("Удалить эту заметку?")) return;
    deleteNote.mutate(note.id);
  };

  return (
    <div className="flex h-full flex-col" style={{ background: "var(--app-bg)" }}>
      {/* Toolbar: segmented control + delete */}
      <div className="flex items-center justify-between gap-2 p-3">
        <div
          className="inline-flex rounded-[var(--app-radius-sm)] p-0.5"
          style={{ background: "var(--app-bg-tertiary)" }}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={preview}
            onClick={() => setPreview(true)}
            className={cn(
              "rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors",
              preview
                ? "bg-[var(--app-bg-secondary)] text-[var(--app-label)] shadow-sm"
                : "text-[var(--app-label-secondary)] hover:text-[var(--app-label)]"
            )}
            style={{ letterSpacing: "-0.01em" }}
          >
            Превью
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!preview}
            onClick={() => setPreview(false)}
            className={cn(
              "rounded-[6px] px-4 py-2 text-[13px] font-medium transition-colors",
              !preview
                ? "bg-[var(--app-bg-secondary)] text-[var(--app-label)] shadow-sm"
                : "text-[var(--app-label-secondary)] hover:text-[var(--app-label)]"
            )}
            style={{ letterSpacing: "-0.01em" }}
          >
            Редактор
          </button>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleteNote.isPending}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--app-radius-sm)] text-[var(--app-label-tertiary)] transition-colors hover:bg-[var(--app-fill)] hover:text-[#ff453a] disabled:opacity-50"
          title="Удалить заметку"
          aria-label="Удалить заметку"
        >
          <Trash2 size={18} strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden px-8 pb-12 pt-2">
        <input
          type="text"
          value={title}
          onChange={(e) => {
            hasUserEdited.current = true;
            setTitle(e.target.value);
          }}
          placeholder="Заголовок"
          className="mb-4 w-full border-0 bg-transparent p-0 text-[22px] font-semibold text-[var(--app-label)] placeholder-[var(--app-label-tertiary)] focus:outline-none"
          style={{ letterSpacing: "-0.022em", lineHeight: 1.3 }}
        />
        {preview ? (
          <div className="prose-apple max-w-none flex-1 overflow-y-auto pr-4">
            <ReactMarkdown>{content || "*Пусто*"}</ReactMarkdown>
          </div>
        ) : (
          <textarea
            value={content}
            onChange={(e) => {
              hasUserEdited.current = true;
              setContent(e.target.value);
            }}
            placeholder="Начните писать…"
            className="min-h-[300px] flex-1 resize-none border-0 bg-transparent p-0 text-[15px] text-[var(--app-label)] placeholder-[var(--app-label-tertiary)] focus:outline-none"
            style={{
              letterSpacing: "-0.02em",
              lineHeight: 1.47,
            }}
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
}

