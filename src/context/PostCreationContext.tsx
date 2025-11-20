"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { Media } from "@prisma/client";

interface Session {
  user: {
    id: string;
    email?: string;
    name?: string;
  } | null;
  [key: string]: any;
}

/** Данные поста, которыми можно предварительно заполнить мастер (режим «редактировать») */
export interface InitialPostData {
  id: string;
  type: string;         // "QUOTE" | "ARTICLE" | "PHOTO" | "VIDEO" | "MOMENT" | "CLIP"
  title: string | null;
  content: string;
  attachments: Media[]; // те же объекты, что приходят в post.attachments
  categories: string[]; // имена категорий поста
}

interface PostCreationContextType {
  open: boolean;
  openDialog: () => void;
  /** Открыть диалог редактирования уже с данными конкретного поста */
  openDialogWithPost: (data: InitialPostData) => void;
  closeDialog: () => void;
  session: Session | null;
  userId: string | null;
  /** Если не null — мастер открыт в режиме редактирования и эти данные нужно подставить в форму */
  initialPostData: InitialPostData | null;
}

interface PostCreationProviderProps {
  children: ReactNode;
  session: Session;
}

const PostCreationContext = createContext<PostCreationContextType | undefined>(
  undefined,
);

export const PostCreationProvider: React.FC<PostCreationProviderProps> = ({
  children,
  session,
}) => {
  const [open, setOpen] = useState(false);
  const [initialPostData, setInitialPostData] =
    useState<InitialPostData | null>(null);

  // Обычное создание поста — без предзаполненных данных
  const openDialog = () => {
    setInitialPostData(null);
    setOpen(true);
  };

  // Режим редактирования: сохраняем данные поста и открываем визард
  const openDialogWithPost = (data: InitialPostData) => {
    setInitialPostData(data);
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setInitialPostData(null);
  };

  const userId = session?.user?.id ?? null;

  return (
    <PostCreationContext.Provider
      value={{
        open,
        openDialog,
        openDialogWithPost,
        closeDialog,
        session,
        userId,
        initialPostData,
      }}
    >
      {children}
    </PostCreationContext.Provider>
  );
};

export const usePostCreation = () => {
  const context = useContext(PostCreationContext);
  if (!context) {
    throw new Error(
      "usePostCreation must be used within a PostCreationProvider",
    );
  }
  return context;
};
