"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Pin,
  Tag,
  Share2,
  Download,
  Trash2,
  Edit,
  Eye,
  CheckSquare,
  Type,
  Code,
  Bold,
  Italic,
  Plus,
  X,
  Shield,
  AlertTriangle,
  FileText,
  Search,
  ServerOff,
  Copy,
  Sparkles,
} from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import { useChatStore } from "../../store/useChatStore";

const FILTER_TABS = ["All", "Pinned", "Keys & IDs"] as const;
type FilterTab = (typeof FILTER_TABS)[number];

export default function PrivateNotesWorkspace() {
  const { theme } = useTheme();
  const {
    notes,
    activeNoteId,
    setActiveNoteId,
    createNote,
    updateNote,
    deleteNote,
  } = useChatStore();

  const [query, setQuery] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("All");
  const [editMode, setEditMode] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [checklistItems, setChecklistItems] = useState<Array<{ id: string; text: string; done: boolean }>>([]);
  const [showKeyBlock, setShowKeyBlock] = useState(false);
  const [keyBlockContent, setKeyBlockContent] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeNoteId) || null,
    [notes, activeNoteId]
  );

  const filteredNotes = useMemo(() => {
    let result = notes;
    const needle = query.trim().toLowerCase();
    if (needle) {
      result = result.filter(
        (note) =>
          note.title.toLowerCase().includes(needle) ||
          note.body.toLowerCase().includes(needle) ||
          note.snippet.toLowerCase().includes(needle)
      );
    }
    if (filterTab === "Pinned") {
      result = result.filter((n) => n.pinned);
    } else if (filterTab === "Keys & IDs") {
      result = result.filter(
        (n) => n.body.includes("uqz1") || n.body.includes("KEY") || n.body.includes("ID")
      );
    }
    return result;
  }, [notes, query, filterTab]);

  const pinnedCount = notes.filter((n) => n.pinned).length;
  const totalCount = notes.length;

  useEffect(() => {
    if (activeNote) {
      setNoteTitle(activeNote.title);
      setNoteBody(activeNote.body);
      setEditMode(true);
      setChecklistItems(activeNote.checklist || []);
    } else {
      setNoteTitle("");
      setNoteBody("");
      setChecklistItems([]);
    }
  }, [activeNote]);

  const handleCreateNote = () => {
    void createNote("", "", true);
  };

  const handleSaveNote = () => {
    if (!activeNoteId) return;
    void updateNote(activeNoteId, { title: noteTitle, body: noteBody, isDraft: false });
    showToast("Note saved", "success");
  };

  const handleTogglePin = () => {
    if (!activeNoteId) return;
    void updateNote(activeNoteId, { pinned: !activeNote?.pinned });
    showToast(activeNote?.pinned ? "Unpinned" : "Pinned", "success");
  };

  const handleDeleteNote = () => {
    if (!activeNoteId) return;
    void deleteNote(activeNoteId);
    setShowDeleteConfirm(false);
    showToast("Note deleted", "success");
  };

  const handleExportJSON = () => {
    if (!activeNote) return;
    const data = JSON.stringify(activeNote, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `uqzera-note-${activeNote.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported as JSON", "success");
  };

  const handleShareViaP2P = () => {
    if (!activeNote) return;
    const summary = `${activeNote.title}\n\n${activeNote.body}`;
    navigator.clipboard.writeText(summary);
    showToast("Copied for P2P sharing", "success");
  };

  const handleInsertShareId = () => {
    const shareId = "uqz1" + Math.random().toString(36).substring(2, 15);
    setNoteBody(noteBody + `\n\nShare ID: \`${shareId}\``);
  };

  const handleInsertChecklist = () => {
    const newItem = { id: `checklist-${Date.now()}`, text: "", done: false };
    setChecklistItems([...checklistItems, newItem]);
  };

  const handleToggleChecklist = (id: string) => {
    setChecklistItems(
      checklistItems.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleShowKeyBlock = () => {
    setShowKeyBlock(true);
    setKeyBlockContent(
      "-----BEGIN PGP PUBLIC KEY BLOCK-----\n\n" + "uqz1" + Math.random().toString(36).substring(2, 30) + "\n\n-----END PGP PUBLIC KEY BLOCK-----"
    );
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const renderMarkdown = (content: string) => {
    return (
      <div className="prose prose-sm max-w-none text-[var(--text-primary)]">
        {content.split("\n").map((line, i) => {
          const checklistMatch = line.match(/^\[([ x])\] (.+)$/);
          if (checklistMatch) {
            return (
              <div key={i} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={checklistMatch[1] === "x"}
                  readOnly
                  className="mt-1 h-4 w-4 rounded border-[var(--border)] text-emerald-500"
                />
                <span className={checklistMatch[1] === "x" ? "line-through text-[var(--text-muted)]" : ""}>
                  {checklistMatch[2]}
                </span>
              </div>
            );
          }
          if (line.startsWith("```")) {
            return <code key={i} className="block bg-[var(--input)] p-3 rounded font-mono text-sm overflow-x-auto" />;
          }
          if (line.startsWith("`") && line.endsWith("`") && line.length > 2) {
            return <code key={i} className="bg-[var(--input)] px-1.5 py-0.5 rounded font-mono text-sm" />;
          }
          if (line.startsWith("**") && line.endsWith("**")) {
            return <strong key={i} className="block">{line.slice(2, -2)}</strong>;
          }
          return <p key={i} className="text-sm leading-relaxed">{line}</p>;
        })}
      </div>
    );
  };

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  // Theme-aware colors - solid opaque surfaces, no glass/blur
  const sidebarBg = theme === "light" ? "bg-white" : "bg-[#0B0F16]";
  const sidebarBorder = "border-[var(--border)]";
  const inputBg = "bg-[var(--input)]";
  const inputBorder = "border-[var(--border)]";
  const textPrimary = "text-[var(--text-primary)]";
  const textSecondary = "text-[var(--text-secondary)]";
  const textMuted = "text-[var(--text-muted)]";
  const accent = "text-emerald-500";
  const accentBg = "bg-emerald-500/10";
  const hoverBg = theme === "light" ? "hover:bg-slate-50" : "hover:bg-white/5";
  const activeBg = "bg-emerald-500/10";
  const canvasBg = "bg-[var(--canvas)]";
  const subbarBg = "bg-[var(--subbar)]";
  const elevatedBg = "bg-[var(--elevated)]";

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Left Notes Sidebar */}
      <div
        className={`hidden md:flex min-h-0 shrink-0 flex-col ${sidebarBorder} ${sidebarBg}`}
        style={{ width: theme === "light" ? "320px" : "310px" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b {sidebarBorder} px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold {textPrimary}">Private Notes</h2>
            <p className="text-[11px] {textMuted}">{totalCount} notes • {pinnedCount} pinned</p>
          </div>
          <button
            type="button"
            aria-label="Create new note"
            onClick={handleCreateNote}
            className="flex h-7 w-7 items-center justify-center rounded-lg {textSecondary} transition {hoverBg}"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
          </button>
        </div>

        {/* Search */}
        <div className="px-3 py-3 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 {textMuted}" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            aria-label="Search notes"
            className={`w-full rounded-lg border ${inputBorder} ${inputBg} pl-9 pr-3 py-2 text-xs {textPrimary} placeholder:{textMuted} outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500`}
          />
        </div>

        {/* Filter Pills */}
        <div className="px-3 pb-2 flex gap-1">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilterTab(tab)}
              className={`px-3 py-1 rounded-full text-[11px] font-medium transition ${
                filterTab === tab
                  ? `${accentBg} ${accent}`
                  : `${textMuted} hover:text-[var(--text-primary)] ${hoverBg}`
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Notes List */}
        <div className="min-h-0 flex-1 overflow-y-auto custom-scrollbar">
          {filteredNotes.length === 0 && (
            <p className="px-4 py-8 text-center text-xs {textMuted}">No notes found</p>
          )}
          {filteredNotes.map((note) => (
            <button
              key={note.id}
              type="button"
              aria-pressed={note.id === activeNoteId}
              onClick={() => setActiveNoteId(note.id)}
              className={`flex w-full flex-col gap-1 border-b border-l-2 border-[var(--border)] px-4 py-3 text-left transition ${
                note.id === activeNoteId
                  ? `border-l-emerald-500 ${activeBg} ${textPrimary}`
                  : `border-l-transparent ${textSecondary} ${hoverBg}`
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="truncate text-sm font-medium flex items-center gap-1">
                  {note.title || "Untitled"}
                  {note.pinned && <Pin className="h-3 w-3 flex-shrink-0 text-emerald-500" aria-label="Pinned" />}
                  <Shield className="h-3 w-3 flex-shrink-0 text-emerald-500" aria-label="Encrypted" />
                </span>
                <span className="flex shrink-0 items-center gap-1 text-[10px] {textMuted}">
                  {formatTime(note.updatedAt)}
                </span>
              </div>
              <span className="line-clamp-1 text-xs {textMuted}">{note.snippet || "Empty note"}</span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t {sidebarBorder} px-4 py-3">
          <div className="flex items-center justify-center gap-1 text-[10px] {textMuted}">
            <ServerOff className="h-3 w-3" />
            <span>Local storage only • Stored on this device</span>
          </div>
        </div>
      </div>

      {/* Right Notes Editor */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden {canvasBg}">
        {activeNote ? (
          <>
            {/* Editor Header */}
            <div className="shrink-0 border-b border-[var(--border)] {subbarBg} px-4 py-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title"
                className={`w-full rounded-lg border ${inputBorder} ${inputBg} px-3 py-2 text-sm font-medium {textPrimary} placeholder:{textMuted} outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500`}
              />
              <p className="mt-1 text-xs {textMuted}">Encrypted locally • Stored strictly on device • No backend storage</p>
            </div>

            {/* Toolbar */}
            <div className="shrink-0 border-b border-[var(--border)] {subbarBg} px-3 py-2 flex flex-wrap items-center gap-1">
              <div className="flex items-center gap-1 border-r border-[var(--border)] pr-3 mr-3">
                <button
                  type="button"
                  onClick={() => setEditMode(!editMode)}
                  className={`px-2 py-1 rounded text-xs font-medium transition ${
                    editMode ? `${accentBg} ${accent}` : `${textMuted} ${hoverBg}`
                  }`}
                  title={editMode ? "Switch to Preview" : "Switch to Edit"}
                >
                  {editMode ? <Edit className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>

              <div className="flex items-center gap-1 border-r border-[var(--border)] pr-3 mr-3">
                <button
                  type="button"
                  onClick={handleTogglePin}
                  className={`px-2 py-1 rounded text-xs font-medium transition ${
                    activeNote?.pinned ? `${accentBg} ${accent}` : `${textMuted} ${hoverBg}`
                  }`}
                  title={activeNote?.pinned ? "Unpin" : "Pin"}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleShareViaP2P}
                  className={`px-2 py-1 rounded text-xs font-medium ${textMuted} ${hoverBg} hover:text-emerald-500`}
                  title="Share P2P"
                >
                  <Share2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleExportJSON}
                  className={`px-2 py-1 rounded text-xs font-medium ${textMuted} ${hoverBg} hover:text-emerald-500`}
                  title="Export JSON"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className={`px-2 py-1 rounded text-xs font-medium ${textMuted} ${hoverBg} hover:text-red-500`}
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Zero-knowledge banner */}
              <div className="flex-1 flex items-center justify-center">
                <span className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium ${accentBg} ${accent}`}>
                  <Shield className="h-3 w-3" />
                  E2EE • Zero server storage • AES-256-GCM
                </span>
              </div>

              <div className="flex items-center gap-1 border-l border-[var(--border)] pl-3 ml-3">
                <button
                  type="button"
                  onClick={() => setNoteBody(noteBody + "\n**" + "bold" + "**")}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Bold"
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setNoteBody(noteBody + "\n*" + "italic" + "*")}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Italic"
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setNoteBody(noteBody + "\n```\ncode\n```")}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Code"
                >
                  <Code className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleInsertChecklist}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Add checklist item"
                >
                  <CheckSquare className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleInsertShareId}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Insert Share ID"
                >
                  <Type className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleShowKeyBlock}
                  className={`px-2 py-1 rounded text-xs ${textMuted} ${hoverBg}`}
                  title="Insert KEY/ID block"
                >
                  <Tag className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Key/ID Block Modal */}
            {showKeyBlock && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className={`w-full max-w-md rounded-xl ${elevatedBg} border border-[var(--border)] p-4`}>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold {textPrimary}">KEY / ID Block</h3>
                    <button
                      onClick={() => setShowKeyBlock(false)}
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="relative mb-3">
                    <textarea
                      value={keyBlockContent}
                      onChange={(e) => setKeyBlockContent(e.target.value)}
                      readOnly
                      className={`w-full h-32 font-mono text-xs ${inputBg} border ${inputBorder} rounded p-3 {textPrimary} resize-none`}
                    />
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(keyBlockContent);
                        showToast("Copied to clipboard", "success");
                      }}
                      className="absolute bottom-2 right-2 px-2 py-1 rounded text-xs font-medium bg-emerald-500/10 text-emerald-500"
                    >
                      Copy
                    </button>
                  </div>
                  <button
                    onClick={() => setShowKeyBlock(false)}
                    className="w-full py-2 rounded-lg border border-[var(--border)] bg-[var(--input)] text-sm font-medium {textPrimary} {hoverBg}"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Editor Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {editMode ? (
                <textarea
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Start writing your encrypted note..."
                  className={`w-full h-full min-h-[300px] font-mono text-sm bg-transparent border-none outline-none resize-none {textPrimary} placeholder:{textMuted}`}
                  spellCheck={false}
                />
              ) : (
                <div className="w-full min-h-[300px] {textPrimary}">{renderMarkdown(noteBody)}</div>
              )}

              {/* Verification Checklist */}
              {checklistItems.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-4">
                  <h4 className="mb-3 text-sm font-semibold {textPrimary} micro-label">Verification Checklist</h4>
                  <div className="space-y-2">
                    {checklistItems.map((item) => (
                      <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="h-4 w-4 rounded border-[var(--border)] text-emerald-500 focus:ring-emerald-500"
                        />
                        <span className={`text-sm ${item.done ? "line-through text-[var(--text-muted)]" : textSecondary}`}>
                          {item.text || "Checklist item"}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* KEY/ID Block Display */}
              {showKeyBlock && keyBlockContent && (
                <div className="mt-6 border-t border-[var(--border)] pt-4">
                  <h4 className="mb-3 text-sm font-semibold {textPrimary} micro-label">Key / ID Block</h4>
                  <div className="relative">
                    <pre className={`bg-[var(--input)] border ${inputBorder} rounded p-3 overflow-x-auto`}>
                      <code className="font-mono text-xs {textPrimary}">{keyBlockContent}</code>
                    </pre>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(keyBlockContent);
                        showToast("Copied to clipboard", "success");
                      }}
                      className="absolute top-2 right-2 px-2 py-1 rounded text-xs font-medium bg-emerald-500/10 text-emerald-500"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Status Bar */}
            <div className="shrink-0 border-t border-[var(--border)] {subbarBg} px-4 py-2">
              <p className="text-[10px] {textMuted} flex items-center justify-between">
                <span>Local Vault Active • 0 bytes server storage</span>
                <span>ID: {activeNote.id.slice(0, 8)}</span>
              </p>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className={`w-full max-w-md rounded-xl ${elevatedBg} border border-[var(--border)] p-4`}>
                  <div className="flex items-center gap-2 mb-3 {textPrimary}">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <h3 className="font-semibold">Delete Note</h3>
                  </div>
                  <p className="mb-4 {textSecondary}">Are you sure you want to delete this note? This action cannot be undone.</p>
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--input)] text-sm font-medium {textPrimary} {hoverBg}"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleDeleteNote}
                      className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Toast */}
            {toast && (
              <div className="fixed bottom-4 right-4 z-50 animate-slide-up">
                <div
                  className={`px-4 py-3 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 ${
                    toast.type === "success"
                      ? "bg-emerald-600 text-white"
                      : "bg-red-600 text-white"
                  }`}
                >
                  {toast.message}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="flex h-full items-center justify-center p-8">
            <div className="text-center">
              <FileText className="mx-auto h-16 w-16 {textMuted}" strokeWidth={1.5} />
              <h3 className="mt-4 text-lg font-semibold {textPrimary}">No note selected</h3>
              <p className="mt-2 {textSecondary}">Select a note from the sidebar or create a new one</p>
              <button
                onClick={handleCreateNote}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-medium hover:bg-emerald-600"
              >
                <Plus className="h-4 w-4" />
                Create Note
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}