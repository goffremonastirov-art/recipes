import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

// Демо-пароль для всіх сід-користувачів
const DEMO_PASSWORD = "password123";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED }),
});

const ingredients: [string, string][] = [
  ["Буряк", "г"],
  ["Капуста", "г"],
  ["Картопля", "г"],
  ["Морква", "г"],
  ["Цибуля", "г"],
  ["Свинина", "г"],
  ["Яловичина", "г"],
  ["Томатна паста", "ст. л."],
  ["Часник", "зубчик"],
  ["Сметана", "г"],
  ["Борошно", "г"],
  ["Яйце", "шт"],
  ["Молоко", "мл"],
  ["Цукор", "г"],
  ["Сіль", "ч. л."],
  ["Сир кисломолочний", "г"],
  ["Вишня", "г"],
  ["Огірок", "г"],
  ["Помідор", "г"],
  ["Олія соняшникова", "мл"],
  ["Масло вершкове", "г"],
  ["Кріп", "г"],
];

async function main() {
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await prisma.ingredient.createMany({
    data: ingredients.map(([name, unit]) => ({ name, unit })),
  });
  const ing = Object.fromEntries(
    (await prisma.ingredient.findMany()).map((i) => [i.name, i.id]),
  );
  const items = (list: [string, number, string?][]) => ({
    create: list.map(([name, quantity, note]) => ({
      ingredientId: ing[name],
      quantity,
      note,
    })),
  });

  const [olena, taras, iryna] = await Promise.all([
    prisma.user.create({
      data: { name: "Олена Коваль", email: "olena@example.com", bio: "Готую борщі за бабусиними рецептами.", passwordHash },
    }),
    prisma.user.create({
      data: { name: "Тарас Мельник", email: "taras@example.com", bio: "Шеф вихідного дня, люблю тісто.", passwordHash },
    }),
    prisma.user.create({
      data: { name: "Ірина Бойко", email: "iryna@example.com", bio: "Легкі салати та десерти.", passwordHash },
    }),
  ]);

  const [borshch, varenyky, syrnyky, salad, deruny] = await Promise.all([
    prisma.dish.create({ data: { name: "Борщ", category: "SOUP", description: "Класичний український суп з буряком.", ownerId: olena.id } }),
    prisma.dish.create({ data: { name: "Вареники", category: "MAIN", description: "Тісто з начинкою, відварене у воді.", ownerId: taras.id } }),
    prisma.dish.create({ data: { name: "Сирники", category: "DESSERT", description: "Пухкі оладки з кисломолочного сиру.", ownerId: iryna.id } }),
    prisma.dish.create({ data: { name: "Овочевий салат", category: "SALAD", description: "Свіжі сезонні овочі.", ownerId: iryna.id } }),
    prisma.dish.create({ data: { name: "Деруни", category: "MAIN", description: "Картопляні оладки.", ownerId: taras.id } }),
  ]);

  await prisma.recipe.create({
    data: {
      title: "Червоний борщ зі свининою",
      description: "Насичений борщ, як у бабусі.",
      instructions:
        "Відваріть свинину 1 год.\nОбсмажте цибулю, моркву й буряк з томатною пастою.\nДодайте картоплю та капусту до бульйону, варіть 15 хв.\nДодайте засмажку й часник, доведіть до кипіння.\nПодавайте зі сметаною.",
      prepMinutes: 120,
      servings: 6,
      difficulty: "MEDIUM",
      dishId: borshch.id,
      authorId: olena.id,
      ingredients: items([
        ["Свинина", 500],
        ["Буряк", 300],
        ["Капуста", 300],
        ["Картопля", 400],
        ["Морква", 150],
        ["Цибуля", 100],
        ["Томатна паста", 2],
        ["Часник", 3],
        ["Сметана", 100, "для подачі"],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Пісний борщ",
      description: "Легший варіант без м'яса.",
      instructions:
        "Зваріть картоплю.\nОбсмажте овочі на олії.\nДодайте капусту і засмажку, варіть 10 хв.\nПриправте часником.",
      prepMinutes: 60,
      servings: 4,
      difficulty: "EASY",
      dishId: borshch.id,
      authorId: iryna.id,
      ingredients: items([
        ["Буряк", 250],
        ["Капуста", 250],
        ["Картопля", 300],
        ["Морква", 100],
        ["Цибуля", 100],
        ["Олія соняшникова", 30],
        ["Часник", 2],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Вареники з вишнями",
      instructions:
        "Замісіть тісто з борошна, яйця, молока та солі.\nВідкачайте, виріжте кружальця.\nВикладіть вишні з цукром, заліпіть.\nВаріть 3–4 хв після спливання.",
      prepMinutes: 75,
      servings: 4,
      difficulty: "HARD",
      dishId: varenyky.id,
      authorId: taras.id,
      ingredients: items([
        ["Борошно", 400],
        ["Яйце", 1],
        ["Молоко", 200],
        ["Сіль", 0.5],
        ["Вишня", 500, "без кісточок"],
        ["Цукор", 80],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Вареники з картоплею",
      instructions:
        "Зваріть картоплю, зробіть пюре.\nОбсмажте цибулю на маслі, змішайте з пюре.\nЛіпіть вареники, варіть 5 хв.",
      prepMinutes: 90,
      servings: 5,
      difficulty: "MEDIUM",
      dishId: varenyky.id,
      authorId: olena.id,
      ingredients: items([
        ["Борошно", 400],
        ["Яйце", 1],
        ["Картопля", 700],
        ["Цибуля", 150],
        ["Масло вершкове", 50],
        ["Сіль", 1],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Сирники класичні",
      instructions:
        "Змішайте сир, яйце, цукор і борошно.\nСформуйте кружечки, обваляйте в борошні.\nСмажте на маслі по 3 хв з кожного боку.",
      prepMinutes: 25,
      servings: 3,
      difficulty: "EASY",
      dishId: syrnyky.id,
      authorId: iryna.id,
      ingredients: items([
        ["Сир кисломолочний", 500],
        ["Яйце", 1],
        ["Цукор", 40],
        ["Борошно", 60],
        ["Масло вершкове", 30],
        ["Сметана", 100, "для подачі"],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Літній салат",
      instructions: "Наріжте овочі, посоліть, заправте олією та посипте кропом.",
      prepMinutes: 10,
      servings: 2,
      difficulty: "EASY",
      dishId: salad.id,
      authorId: iryna.id,
      ingredients: items([
        ["Огірок", 200],
        ["Помідор", 250],
        ["Цибуля", 50],
        ["Олія соняшникова", 20],
        ["Кріп", 10],
        ["Сіль", 0.5],
      ]),
    },
  });

  await prisma.recipe.create({
    data: {
      title: "Деруни зі сметаною",
      instructions:
        "Натріть картоплю й цибулю, відтисніть сік.\nДодайте яйце, борошно, сіль.\nСмажте на олії до золотистої скоринки.",
      prepMinutes: 40,
      servings: 4,
      difficulty: "MEDIUM",
      dishId: deruny.id,
      authorId: taras.id,
      ingredients: items([
        ["Картопля", 800],
        ["Цибуля", 100],
        ["Яйце", 1],
        ["Борошно", 40],
        ["Олія соняшникова", 60],
        ["Сметана", 150, "для подачі"],
      ]),
    },
  });

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.dish.count(),
    prisma.ingredient.count(),
    prisma.recipe.count(),
  ]);
  console.log("Seeded users/dishes/ingredients/recipes:", counts.join("/"));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
