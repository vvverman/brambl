// Скрипт для создания PERSONAL-профиля для всех пользователей, у которых его ещё нет.
const { PrismaClient, ProfileType } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  const usersWithoutPersonalProfile = await prisma.user.findMany({
    where: {
      profiles: {
        none: {
          type: ProfileType.PERSONAL,
        },
      },
    },
    select: {
      id: true,
      email: true,
      username: true,
    },
  });

  console.log(
    `Найдено пользователей без PERSONAL-профиля: ${usersWithoutPersonalProfile.length}`
  );

  for (const user of usersWithoutPersonalProfile) {
    try {
      const profile = await prisma.profile.create({
        data: {
          userId: user.id,
          type: ProfileType.PERSONAL,
        },
      });

      console.log(
        `Создан PERSONAL-профиль ${profile.id} для user ${user.id} (${user.email || user.username || "без email/username"})`
      );
    } catch (error) {
      console.error(
        `Ошибка при создании PERSONAL-профиля для user ${user.id}:`,
        error
      );
    }
  }
}

main()
  .catch((e) => {
    console.error("Фатальная ошибка скрипта:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
