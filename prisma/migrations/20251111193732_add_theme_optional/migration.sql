/*
  Warnings:

  - You are about to drop the column `coverUrl` on the `posts` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "Theme" AS ENUM ('Творчество', 'Танцы', 'Развлечения', 'Юмор', 'Фитнес', 'Кулинария', 'DIY', 'Красота', 'Мода', 'Образование', 'Личное', 'Игры', 'Путешествия', 'Животные', 'Музыка', 'Спорт', 'Новости', 'Авто', 'Техника', 'Наука', 'Технологии', 'Экология', 'Духовное', 'Самопознание', 'Кино', 'Искусство', 'Мотивация', 'Психология', 'Литература', 'История', 'Общественное', 'Помощь', 'Разное');

-- AlterTable
ALTER TABLE "posts" DROP COLUMN "coverUrl",
ADD COLUMN     "theme" "Theme";
