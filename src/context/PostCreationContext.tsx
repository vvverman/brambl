"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface Session {
  user: {
    id: string;
    email?: string;
    name?: string;
  } | null;
  [key: string]: any;
}

interface PostCreationContextType {
  open: boolean;
  openDialog: () => void;
  closeDialog: () => void;
  session: Session | null;
  userId: string | null;
}

interface PostCreationProviderProps {
  children: ReactNode;
  session: Session;
}

const PostCreationContext = createContext<PostCreationContextType | undefined>(undefined);

export const PostCreationProvider: React.FC<PostCreationProviderProps> = ({ children, session }) => {
  const [open, setOpen] = useState(false);

  const openDialog = () => setOpen(true);
  const closeDialog = () => setOpen(false);

  const userId = session?.user?.id ?? null;

  return (
    <PostCreationContext.Provider value={{ open, openDialog, closeDialog, session, userId }}>
      {children}
    </PostCreationContext.Provider>
  );
};

export const usePostCreation = () => {
  const context = useContext(PostCreationContext);
  if (!context) {
    throw new Error("usePostCreation must be used within a PostCreationProvider");
  }
  return context;
};
