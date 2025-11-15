import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const categories = [
    "Творчество", "Танцы", "Развлечения", "Юмор", "Фитнес",
    "Кулинария", "DIY", "Красота", "Мода", "Образование",
    "Личное", "Игры", "Путешествия", "Животные", "Музыка",
    "Спорт", "Новости", "Авто", "Техника", "Наука",
    "Технологии", "Экология"
  ];

  for (const name of categories) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  
  console.log("✅ Категории успешно добавлены!");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
