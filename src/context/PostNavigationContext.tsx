"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";

type CollectionKey = string;

interface PostNavigationState {
  collectionKey: CollectionKey | null;
  postIds: string[];
  currentIndex: number;
  originUrl: string | null;
}

interface OpenPostFromCollectionArgs {
  collectionKey: CollectionKey;
  postIds: string[];
  postId: string;
  originUrl?: string | null;
}

interface PostNavigationContextValue {
  state: PostNavigationState;
  openPostFromCollection: (args: OpenPostFromCollectionArgs) => void;
  goToPrev: () => void;
  goToNext: () => void;
}

const PostNavigationContext = createContext<PostNavigationContextValue | null>(
  null,
);

const initialState: PostNavigationState = {
  collectionKey: null,
  postIds: [],
  currentIndex: -1,
  originUrl: null,
};

export function PostNavigationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PostNavigationState>(initialState);
  const router = useRouter();

  const openPostFromCollection = useCallback(
    ({ collectionKey, postIds, postId, originUrl }: OpenPostFromCollectionArgs) => {
      if (!postIds.length) {
        router.push(`/posts/${postId}`);
        return;
      }

      const index = postIds.findIndex((id) => id === postId);

      if (index === -1) {
        router.push(`/posts/${postId}`);
        return;
      }

      setState({
        collectionKey,
        postIds,
        currentIndex: index,
        originUrl: originUrl ?? null,
      });

      router.push(`/posts/${postId}`);
    },
    [router],
  );

  const goToIndex = useCallback(
    (nextIndex: number) => {
      if (!state.postIds.length) return;
      if (nextIndex < 0 || nextIndex >= state.postIds.length) return;

      const nextPostId = state.postIds[nextIndex];

      setState((prev) => ({
        ...prev,
        currentIndex: nextIndex,
      }));

      router.push(`/posts/${nextPostId}`);
    },
    [router, state.postIds],
  );

  const goToPrev = useCallback(() => {
    if (state.currentIndex <= 0) return;
    goToIndex(state.currentIndex - 1);
  }, [goToIndex, state.currentIndex]);

  const goToNext = useCallback(() => {
    if (state.currentIndex < 0) return;
    goToIndex(state.currentIndex + 1);
  }, [goToIndex, state.currentIndex]);

  const value = useMemo(
    () => ({
      state,
      openPostFromCollection,
      goToPrev,
      goToNext,
    }),
    [state, openPostFromCollection, goToPrev, goToNext],
  );

  return (
    <PostNavigationContext.Provider value={value}>
      {children}
    </PostNavigationContext.Provider>
  );
}

export function usePostNavigation() {
  const ctx = useContext(PostNavigationContext);
  if (!ctx) {
    throw new Error(
      "usePostNavigation must be used within a PostNavigationProvider",
    );
  }
  return ctx;
}
