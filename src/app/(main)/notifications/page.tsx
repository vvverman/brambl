import { Metadata } from "next";
import Notifications from "./Notifications";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function Page() {
  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-1/3 min-w-[320px] max-w-xl border-l border-border bg-[hsl(var(--background))] shadow-xl">
      <main className="flex-1 min-w-0 flex flex-col space-y-5 p-5 overflow-y-auto">
        <div className="rounded-2xl bg-transparent">
          <h1 className="text-xl font-bold">Notifications</h1>
        </div>
        <Notifications />
      </main>
    </div>
  );
}
