"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { StickyNote } from "lucide-react";

import { Textarea } from "@/components/ui/textarea";

interface NotesPanelProps {
  courseId: string;
  chapterId: string;
}

export const NotesPanel = ({ courseId, chapterId }: NotesPanelProps) => {
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>("");

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const response = await axios.get(
          `/api/courses/${courseId}/chapters/${chapterId}/notes`
        );
        setContent(response.data.content || "");
      } catch (error) {
        console.log("[FETCH_NOTE]", error);
      }
    };

    fetchNote();
  }, [courseId, chapterId]);

  useEffect(() => {
    const saveNote = async () => {
      try {
        setIsSaving(true);
        await axios.put(
          `/api/courses/${courseId}/chapters/${chapterId}/notes`,
          { content }
        );
        setLastSaved("Saved");
        setTimeout(() => setLastSaved(""), 2000);
      } catch (error) {
        console.log("[SAVE_NOTE]", error);
        toast.error("Error saving note");
        setLastSaved("Error");
      } finally {
        setIsSaving(false);
      }
    };

    const timeoutId = setTimeout(() => {
      if (content !== "") {
        saveNote();
      }
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [content, courseId, chapterId]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-x-2">
          <StickyNote className="h-5 w-5 text-slate-500" />
          <h3 className="text-lg font-semibold">My Notes</h3>
        </div>
        {lastSaved && (
          <span className="text-xs text-slate-500">
            {isSaving ? "Saving..." : lastSaved}
          </span>
        )}
      </div>
      <Textarea
        placeholder="Write your notes here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="min-h-[150px] resize-y"
      />
    </div>
  );
};
