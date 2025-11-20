import Image from "next/image";
import Link from "next/link";
import { validateRequest } from "@/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default async function AccessMethodsPage() {
  const { user } = await validateRequest();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden">
      <Image
        src="/images/access-methods/bg-access-method.png"
        alt=""
        fill
        priority
        className="pointer-events-none select-none object-cover object-bottom"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col items-center justify-center px-4">
        <div className="flex w-full flex-col items-start gap-10 sm:flex-row sm:justify-center sm:gap-16">
          {/* ЛЕВО: Метод №1 */}
          <div className="flex w-full max-w-sm flex-col">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-neutral-300">
              Метод №1
            </p>
            <div className="flex w-full flex-col gap-4 rounded-2xl border border-neutral-800 bg-black/60 backdrop-blur-md px-8 py-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
              <div className="relative h-24 w-full">
                <Image
                  src="/images/access-methods/blat.svg"
                  alt="иметь связи"
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              <Input
                type="text"
                placeholder="код приглашения"
                className="h-24 text-center"
              />

              <Button className="mt-1" asChild>
                <Link href="/setup-profile">
                  Войти
                </Link>
              </Button>
            </div>

            <p className="mt-3 text-sm font-semibold text-white">
              Святое дело.
            </p>
          </div>

          {/* ПРАВО: Метод №2 */}
          <div className="flex w-full max-w-sm flex-col">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-neutral-300">
              Метод №2
            </p>
            <div className="flex w-full flex-col gap-4 rounded-2xl border border-neutral-800 bg-black/60 backdrop-blur-md px-8 py-8 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
              <div className="relative h-24 w-full">
                <Image
                  src="/images/access-methods/visa.svg"
                  alt="быть полезным"
                  fill
                  className="object-contain"
                  priority
                />
              </div>

              <Textarea
                placeholder="Оставьте ссылки, где Ваша личность и/или деятельность видны лучше всего"
                rows={3}
                className="h-24 resize-none"
              />

              <Button className="mt-1" asChild>
                <Link href="/setup-profile">
                  Отправить заявку
                </Link>
              </Button>
            </div>

            <p className="mt-3 text-xs text-muted-foreground leading-relaxed">
              Все заявки рассматриваются вручную. Срок рассмотрения не ограничен. Визы талантов с радостью выдаются творческим людям. Визы красоты выдаются прекрасным существам с любой планеты.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
