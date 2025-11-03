"use client";

import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { useToast } from "./ui/use-toast";
import kyInstance from "@/lib/ky";

interface FollowButtonProps {
  userId: string;
  isFollowedByUser: boolean;
}

export default function FollowButton({
  userId,
  isFollowedByUser,
}: FollowButtonProps) {
  const { toast } = useToast();
  const [isFollowed, setIsFollowed] = useState(isFollowedByUser);
  const [isLoading, setIsLoading] = useState(false);

  // Poll follow status каждые 2 секунды
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await kyInstance.get(`/api/users/${userId}/followers`);
        const data = await res.json();
        setIsFollowed(data.isFollowedByUser);
      } catch (error) {
        console.error("Poll error:", error);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [userId]);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (isFollowed) {
        await kyInstance.delete(`/api/users/${userId}/followers`);
        setIsFollowed(false);
      } else {
        await kyInstance.post(`/api/users/${userId}/followers`);
        setIsFollowed(true);
      }
    } catch (error) {
      toast({ variant: "destructive", description: "Error" });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleToggle}
      disabled={isLoading}
      variant={isFollowed ? "secondary" : "default"}
      size="sm"
    >
      {isLoading ? "..." : isFollowed ? "Following" : "Follow"}
    </Button>
  );
}
