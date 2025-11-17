"use client";

import { usePostCreation } from "@/context/PostCreationContext";
import PostEditorWizard from "./PostEditorWizard";

export default function PostEditorDialog() {
  const { open, closeDialog } = usePostCreation();

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        width: '33vw',
        overflowY: 'auto',
        backgroundColor: 'black',
        color: 'white',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
      }}
      aria-modal="true"
      role="dialog"
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ position: 'relative', padding: '2rem 1rem 0 1rem' }}>
        <h2 style={{ margin: 0 }}>Создать пост</h2>
        <button
          onClick={closeDialog}
          style={{
            position: 'absolute',
            top: '2rem',
            right: '1rem',
            background: 'transparent',
            color: 'white',
            fontSize: '1.5rem',
            border: 'none',
            cursor: 'pointer',
            lineHeight: 1,
          }}
          aria-label="Закрыть диалог"
        >
          &times;
        </button>
      </div>
      <div style={{ padding: '2rem 1rem 1rem 1rem', flex: 1 }}>
        <PostEditorWizard onSuccess={closeDialog} />
      </div>
    </div>
  );
}
