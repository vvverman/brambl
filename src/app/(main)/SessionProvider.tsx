"use client";

import React, { createContext, useContext } from "react";

interface SessionContext {
  user: {
    id: string;
    email?: string;
    name?: string;
    image?: string;
    displayName?: string;
    username?: string;
    emailVerified?: boolean;
  } | null;
  session: {
    token: string;
    expiresAt: Date;
    ipAddress?: string;
    userAgent?: string;
  } | null;
}

const SessionContext = createContext<SessionContext | null>(null);

export default function SessionProvider({
  children,
  value,
}: React.PropsWithChildren<{ value: SessionContext }>) {
  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}
