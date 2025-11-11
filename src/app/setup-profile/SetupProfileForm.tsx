"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "./actions";
import { useRouter } from "next/navigation";

interface Props {
  initialUsername: string;
  initialDisplayName: string;
}

export default function SetupProfileForm({ initialUsername, initialDisplayName }: Props) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Разрешаем только латиницу, цифры и подчёркивания
    if (/^[a-zA-Z0-9_]*$/.test(value)) {
      setUsername(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await updateProfile({ username, displayName });

    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      // Обновляем роутер чтобы перечитать сессию
      router.refresh();
      router.push("/");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={handleUsernameChange}
          required
          minLength={3}
          placeholder="Only Latin letters, numbers, and underscores"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="displayName">Display Name</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Saving..." : "Save and Continue"}
      </Button>
    </form>
  );
}
