import { Metadata } from "next";
import Bookmarks from "./Bookmarks";

export const metadata: Metadata = {
  title: "Bookmarks",
};

export default function Page() {
  return (
    <main className="w-full min-w-0 space-y-5">
      <div className="rounded-2xl bg-transparent p-5 shadow-sm">
        <h1 className="text-center text-2xl font-bold">Bookmarks</h1>
      </div>
      <Bookmarks />
    </main>
  );
}
