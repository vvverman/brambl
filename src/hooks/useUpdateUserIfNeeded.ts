import { useEffect } from "react";

function useUpdateUserIfNeeded(user: { id: string; email: string }) {
  useEffect(() => {
    if (!user?.id || !user.email) return;

    async function updateUser() {
      const res = await fetch("/api/auth/update-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, email: user.email }),
      });
      const data = await res.json();
      if (data.error) {
        console.error("User update error:", data.error);
      } else {
        console.log("User update success:", data);
      }
    }

    updateUser();
  }, [user]);
}

export default useUpdateUserIfNeeded;
