"use client";

import React, { createContext, useContext, useState } from "react";

interface PostCreationContextType {
  open: boolean;
  openDialog: () => void;
  closeDialog: () => void;
}

const PostCreationContext = createContext<PostCreationContextType | undefined>(undefined);

export const PostCreationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false);

  const openDialog = () => setOpen(true);
  const closeDialog = () => setOpen(false);

  return (
    <PostCreationContext.Provider value={{ open, openDialog, closeDialog }}>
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
