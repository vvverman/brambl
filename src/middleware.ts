import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware:
 * - поддержка коротких URL профиля вида /@username и /@username/...
 *   через переписывание на реальные маршруты /users/username/...
 * - остальной трафик пропускается без изменений.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const { pathname } = url;

  // Обрабатываем только пути, которые начинаются с "/@"
  if (pathname.startsWith("/@")) {
    // Убираем префикс "/@" → остаётся "username" или "username/..."
    const withoutAt = pathname.slice(2); // "/@".length === 2
    const [username, ...restSegments] = withoutAt.split("/");

    if (username) {
      // Собираем новый путь: /users/username[/...]
      const newPathname =
        "/users/" +
        username +
        (restSegments.length ? "/" + restSegments.join("/") : "");

      const rewrittenUrl = url.clone();
      rewrittenUrl.pathname = newPathname;

      return NextResponse.rewrite(rewrittenUrl);
    }
  }

  // Для всех остальных путей — обычная обработка
  return NextResponse.next();
}

// Запускаем middleware для всех обычных роутов приложения,
// исключая статику, картинки и favicon.
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
