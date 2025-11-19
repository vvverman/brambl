import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/animate-ui/components/radix/dialog";

export default async function WelcomePage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center px-4">
        <h1 className="text-center text-[20px] font-bold uppercase tracking-[0.35em] sm:text-[24px] md:text-[28px]">
          ЕСТЬ ТОЛЬКО ДВА СПОСОБА ПОЗНАТЬ BRAMBL
        </h1>

        <div className="mt-10 flex w-full flex-col items-center gap-4 sm:mt-14 sm:flex-row sm:justify-center sm:gap-20">
          {/* ЛЕВАЯ КНОПКА: Иметь связи -> КОД ПРИГЛАШЕНИЯ (ПРОСТАЯ МОДАЛКА) */}
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="h-11 w-[260px] rounded-md border border-neutral-600 bg-black text-[11px] font-semibold uppercase tracking-[0.25em] text-white hover:bg-neutral-900 hover:text-white"
              >
                Иметь связи
              </Button>
            </DialogTrigger>
            <DialogContent className="fixed left-1/2 top-1/2 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2">
              <DialogHeader className="space-y-4 text-left">
                <DialogTitle className="text-lg font-semibold">
                  Введите код приглашения
                </DialogTitle>
              </DialogHeader>

              <div className="mt-6 space-y-2">
                <Label htmlFor="inviteCode" className="text-sm font-medium">
                  Код приглашения
                </Label>
                <Input
                  id="inviteCode"
                  type="text"
                  className="h-11 rounded-md"
                />
              </div>

              <DialogFooter className="mt-6">
                <DialogClose asChild>
                  <Button className="h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800">
                    отправить
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* ПРАВАЯ КНОПКА: Быть полезным -> БОЛЬШАЯ ФОРМА */}
          <Dialog>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="h-11 w-[260px] rounded-md border border-neutral-600 bg-black text-[11px] font-semibold uppercase tracking-[0.25em] text-white hover:bg-neutral-900 hover:text-white"
              >
                Быть полезным
              </Button>
            </DialogTrigger>
            <DialogContent className="fixed left-1/2 top-1/2 w-[90vw] max-w-xl -translate-x-1/2 -translate-y-1/2">
              <DialogHeader className="space-y-4 text-left">
                <DialogTitle className="text-lg font-semibold">
                  я контент-мейкер, ремесленник или бизнес
                </DialogTitle>
                <DialogDescription>
                  заполните форму, чтобы рассказать о себе и своих ресурсах
                </DialogDescription>
              </DialogHeader>

              <div className="mt-6 space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    напишите, что Вы можете принести проекту
                  </p>
                  <textarea
                    id="contribution"
                    className="min-h-[140px] w-full resize-none rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">
                    Добавьте ссылки на Ваши ресурсы
                  </p>
                  <Input
                    id="links"
                    type="text"
                    className="h-11 rounded-md"
                  />
                </div>
              </div>

              <DialogFooter className="mt-6">
                <DialogClose asChild>
                  <Button className="h-11 w-full rounded-md border border-neutral-700 bg-neutral-900 text-sm font-medium text-white hover:bg-neutral-800">
                    отправить
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
