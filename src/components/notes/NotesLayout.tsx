"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { NotesSidebar } from "./NotesSidebar";
import { MarkdownEditor } from "./MarkdownEditor";
import type { Note } from "@/types/database";

export function NotesLayout() {
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const queryClient = useQueryClient();

  const createNote = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Не авторизован");
      const { data, error } = await supabase
        .from("notes")
        .insert({ user_id: user.id, title: "Новая заметка", content: "" })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      setSelectedNote(data);
    },
  });

  return (
    <div className="flex h-screen w-full" style={{ background: "var(--app-bg)" }}>
      <NotesSidebar
        selectedNoteId={selectedNote?.id ?? null}
        onSelectNote={setSelectedNote}
        onNewNote={() => createNote.mutate()}
      />
      <main
        className="flex-1 overflow-hidden"
        style={{
          background: "var(--app-bg)",
          paddingTop: "env(safe-area-inset-top)",
          paddingRight: "env(safe-area-inset-right)",
          paddingBottom: "env(safe-area-inset-bottom)",
          paddingLeft: "env(safe-area-inset-left)",
        }}
      >
        <MarkdownEditor
          note={selectedNote}
          onNoteUpdate={setSelectedNote}
          onNoteDeleted={() => setSelectedNote(null)}
        />
      </main>
    </div>
  );
}
