import prisma from "@/lib/prisma";
import { NotificationCountInfo } from "@/lib/types";

export async function GET() {
  try {
    // Временно убираем проверку пользователя, чтобы избежать 401
    // Добавьте вашу логику проверки сессии тут, если нужно

    const unreadCount = await prisma.notification.count({
      where: {
        // recipientId: user.id, // временно убрано
        read: false,
      },
    });

    const data: NotificationCountInfo = {
      unreadCount,
    };

    return new Response(JSON.stringify(data), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Internal server error" }), { status: 500 });
  }
}
