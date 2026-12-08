import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

// Розширений сід: 5 користувачів, 30 страв, 53 рецепти, 53 інгредієнти.
// Запуск: npm run db:seed   (те саме, що npx prisma db seed)
// УВАГА: сід очищає таблиці User, Session, Dish, Ingredient, Recipe, RecipeIngredient.

const DEMO_PASSWORD = "password123";

type Category = "SOUP" | "MAIN" | "SALAD" | "DESSERT" | "BAKERY" | "DRINK" | "SNACK";
type Difficulty = "EASY" | "MEDIUM" | "HARD";
type Item = [name: string, quantity: number, note?: string];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL_UNPOOLED }),
});

const users: { key: string; name: string; email: string; bio: string }[] = [
  { key: "olena", name: "Олена Коваль", email: "olena@example.com", bio: "Готую борщі за бабусиними рецептами." },
  { key: "taras", name: "Тарас Мельник", email: "taras@example.com", bio: "Шеф вихідного дня, люблю тісто." },
  { key: "iryna", name: "Ірина Бойко", email: "iryna@example.com", bio: "Легкі салати та десерти." },
  { key: "maria", name: "Марія Гончар", email: "maria@example.com", bio: "Пеку хліб і готую домашні обіди." },
  { key: "denys", name: "Денис Лисенко", email: "denys@example.com", bio: "Страви з казана та вечері на вихідні." },
];

const ingredients: [name: string, unit: string][] = [
  ["Буряк", "г"], ["Капуста", "г"], ["Картопля", "г"], ["Морква", "г"], ["Цибуля", "г"],
  ["Свинина", "г"], ["Яловичина", "г"], ["Томатна паста", "ст. л."], ["Часник", "зубчик"],
  ["Сметана", "г"], ["Борошно", "г"], ["Яйце", "шт"], ["Молоко", "мл"], ["Цукор", "г"],
  ["Сіль", "ч. л."], ["Сир кисломолочний", "г"], ["Вишня", "г"], ["Огірок", "г"], ["Помідор", "г"],
  ["Олія соняшникова", "мл"], ["Масло вершкове", "г"], ["Кріп", "г"],
  ["Курка (філе)", "г"], ["Гречка", "г"], ["Рис", "г"], ["Локшина", "г"],
  ["Гриби шампіньйони", "г"], ["Капуста квашена", "г"], ["Ковбаса копчена", "г"],
  ["Перець болгарський", "шт"], ["Мед", "ст. л."], ["Кефір", "мл"], ["Яблуко", "шт"],
  ["Журавлина", "г"], ["Нут", "г"], ["Оливкова олія", "мл"], ["Пармезан", "г"], ["Спагеті", "г"],
  ["Бекон", "г"], ["Вершки 20%", "мл"], ["Перець чорний", "ч. л."], ["Лавровий лист", "шт"],
  ["Сода", "ч. л."], ["Ванільний цукор", "пакет"], ["Какао", "ст. л."], ["Оселедець", "шт"],
  ["Майонез", "г"], ["Петрушка", "г"], ["Кабачок", "шт"], ["Сухофрукти", "г"], ["Лимон", "шт"],
  ["Салат листовий", "г"], ["Вода", "мл"],
];

const dishes: { key: string; name: string; category: Category; owner: string; description?: string }[] = [
  { key: "borshch", name: "Борщ", category: "SOUP", owner: "olena", description: "Класичний український суп з буряком." },
  { key: "vareniky", name: "Вареники", category: "MAIN", owner: "taras", description: "Тісто з начинкою, відварене у воді." },
  { key: "syrnyky", name: "Сирники", category: "DESSERT", owner: "iryna", description: "Пухкі оладки з кисломолочного сиру." },
  { key: "salad", name: "Овочевий салат", category: "SALAD", owner: "iryna", description: "Свіжі сезонні овочі." },
  { key: "deruny", name: "Деруни", category: "MAIN", owner: "taras", description: "Картопляні оладки." },
  { key: "solyanka", name: "Солянка", category: "SOUP", owner: "denys" },
  { key: "holubtsi", name: "Голубці", category: "MAIN", owner: "maria" },
  { key: "lokshyna", name: "Курячий суп з локшиною", category: "SOUP", owner: "olena" },
  { key: "plov", name: "Плов", category: "MAIN", owner: "denys" },
  { key: "hrechka", name: "Гречана каша", category: "MAIN", owner: "maria" },
  { key: "kotlety", name: "Котлети домашні", category: "MAIN", owner: "maria" },
  { key: "spagety", name: "Спагеті", category: "MAIN", owner: "denys" },
  { key: "oladky", name: "Оладки на кефірі", category: "BAKERY", owner: "iryna" },
  { key: "pampushky", name: "Пампушки з часником", category: "BAKERY", owner: "taras" },
  { key: "khlib", name: "Домашній хліб", category: "BAKERY", owner: "maria" },
  { key: "sharlotka", name: "Яблучна шарлотка", category: "DESSERT", owner: "iryna" },
  { key: "medovyk", name: "Медовик", category: "DESSERT", owner: "maria" },
  { key: "brownie", name: "Шоколадний брауні", category: "DESSERT", owner: "olena" },
  { key: "kex", name: "Шоколадний кекс", category: "DESSERT", owner: "olena" },
  { key: "vinehret", name: "Вінегрет", category: "SALAD", owner: "iryna" },
  { key: "oseledets", name: "Оселедець під шубою", category: "SALAD", owner: "denys" },
  { key: "tsezar", name: "Салат Цезар", category: "SALAD", owner: "olena" },
  { key: "salad_chicken", name: "Салат з куркою", category: "SALAD", owner: "denys" },
  { key: "uzvar", name: "Узвар", category: "DRINK", owner: "olena" },
  { key: "moors", name: "Журавлинний морс", category: "DRINK", owner: "denys" },
  { key: "kompot", name: "Компот", category: "DRINK", owner: "maria" },
  { key: "khumus", name: "Хумус", category: "SNACK", owner: "olena" },
  { key: "kabachky", name: "Запечені кабачки", category: "SNACK", owner: "maria" },
  { key: "zapech", name: "Запечена картопля", category: "MAIN", owner: "iryna" },
  { key: "kurka", name: "Курка запечена", category: "MAIN", owner: "maria" },
];

const recipes: {
  title: string;
  description?: string;
  dish: string;
  author: string;
  prepMinutes: number;
  servings: number;
  difficulty: Difficulty;
  instructions: string;
  items: Item[];
}[] = [
  {
    title: "Червоний борщ зі свининою",
    description: "Насичений борщ, як у бабусі.",
    dish: "borshch", author: "olena", prepMinutes: 120, servings: 6, difficulty: "MEDIUM",
    instructions: "Відваріть свинину 1 год.\nОбсмажте цибулю, моркву й буряк з томатною пастою.\nДодайте картоплю та капусту до бульйону, варіть 15 хв.\nДодайте засмажку й часник, доведіть до кипіння.\nПодавайте зі сметаною.",
    items: [
      ["Свинина", 500], ["Буряк", 300], ["Капуста", 300], ["Картопля", 400], ["Морква", 150],
      ["Цибуля", 100], ["Томатна паста", 2], ["Часник", 3], ["Сметана", 100, "для подачі"],
    ],
  },
  {
    title: "Пісний борщ",
    description: "Легший варіант без м'яса.",
    dish: "borshch", author: "iryna", prepMinutes: 60, servings: 4, difficulty: "EASY",
    instructions: "Зваріть картоплю.\nОбсмажте овочі на олії.\nДодайте капусту і засмажку, варіть 10 хв.\nПриправте часником.",
    items: [
      ["Буряк", 250], ["Капуста", 250], ["Картопля", 300], ["Морква", 100], ["Цибуля", 100],
      ["Олія соняшникова", 30], ["Часник", 2],
    ],
  },
  {
    title: "Вареники з вишнями",
    dish: "vareniky", author: "taras", prepMinutes: 75, servings: 4, difficulty: "HARD",
    instructions: "Замісіть тісто з борошна, яйця, молока та солі.\nВідкачайте, виріжте кружальця.\nВикладіть вишні з цукром, заліпіть.\nВаріть 3–4 хв після спливання.",
    items: [
      ["Борошно", 400], ["Яйце", 1], ["Молоко", 200], ["Сіль", 0.5], ["Вишня", 500, "без кісточок"], ["Цукор", 80],
    ],
  },
  {
    title: "Вареники з картоплею",
    dish: "vareniky", author: "olena", prepMinutes: 90, servings: 5, difficulty: "MEDIUM",
    instructions: "Зваріть картоплю, зробіть пюре.\nОбсмажте цибулю на маслі, змішайте з пюре.\nЛіпіть вареники, варіть 5 хв.",
    items: [
      ["Борошно", 400], ["Яйце", 1], ["Картопля", 700], ["Цибуля", 150], ["Масло вершкове", 50], ["Сіль", 1],
    ],
  },
  {
    title: "Сирники класичні",
    dish: "syrnyky", author: "iryna", prepMinutes: 25, servings: 3, difficulty: "EASY",
    instructions: "Змішайте сир, яйце, цукор і борошно.\nСформуйте кружечки, обваляйте в борошні.\nСмажте на маслі по 3 хв з кожного боку.",
    items: [
      ["Сир кисломолочний", 500], ["Яйце", 1], ["Цукор", 40], ["Борошно", 60], ["Масло вершкове", 30], ["Сметана", 100, "для подачі"],
    ],
  },
  {
    title: "Літній салат",
    dish: "salad", author: "iryna", prepMinutes: 10, servings: 2, difficulty: "EASY",
    instructions: "Наріжте овочі, посоліть, заправте олією та посипте кропом.",
    items: [
      ["Огірок", 200], ["Помідор", 250], ["Цибуля", 50], ["Олія соняшникова", 20], ["Кріп", 10], ["Сіль", 0.5],
    ],
  },
  {
    title: "Деруни зі сметаною",
    dish: "deruny", author: "taras", prepMinutes: 40, servings: 4, difficulty: "MEDIUM",
    instructions: "Натріть картоплю й цибулю, відтисніть сік.\nДодайте яйце, борошно, сіль.\nСмажте на олії до золотистої скоринки.",
    items: [
      ["Картопля", 800], ["Цибуля", 100], ["Яйце", 1], ["Борошно", 40], ["Олія соняшникова", 60], ["Сметана", 150, "для подачі"],
    ],
  },
  {
    title: "Солянка м'ясна",
    description: "Густий суп з копченим м'ясом і квашеною капустою.",
    dish: "solyanka", author: "denys", prepMinutes: 90, servings: 6, difficulty: "MEDIUM",
    instructions: "Відваріть яловичину 1,5 год.\nОбсмажте цибулю з томатною пастою, додайте ковбасу й огірки.\nПокладіть капусту в бульйон, варіть 15 хв.\nДодайте засмажку та лимон.",
    items: [
      ["Яловичина", 400], ["Ковбаса копчена", 150], ["Капуста квашена", 200], ["Огірок", 150, "солоний"],
      ["Цибуля", 150], ["Томатна паста", 2], ["Олія соняшникова", 30], ["Лавровий лист", 2], ["Лимон", 1, "скибка"],
    ],
  },
  {
    title: "Голубці з рисом",
    dish: "holubtsi", author: "maria", prepMinutes: 120, servings: 6, difficulty: "MEDIUM",
    instructions: "Відваріть рис.\nЗмішайте з фаршем, цибулею та спеціями.\nЗагорніть у листя капусти й тушкуйте з томатом 1 год.",
    items: [
      ["Капуста", 800, "листя"], ["Рис", 150], ["Яловичина", 300], ["Свинина", 200], ["Цибуля", 100],
      ["Морква", 100], ["Томатна паста", 2], ["Перець чорний", 0.5], ["Сіль", 1],
    ],
  },
  {
    title: "Курячий суп з домашньою локшиною",
    dish: "lokshyna", author: "olena", prepMinutes: 75, servings: 4, difficulty: "EASY",
    instructions: "Варіть курку 40 хв, витягніть м'ясо.\nДодайте картоплю та моркву, у кінці засипте локшину.\nПодавайте з петрушкою.",
    items: [
      ["Курка (філе)", 400], ["Локшина", 150], ["Картопля", 300], ["Морква", 100], ["Цибуля", 80], ["Петрушка", 10], ["Сіль", 1],
    ],
  },
  {
    title: "Плов з яловичиною",
    dish: "plov", author: "denys", prepMinutes: 100, servings: 6, difficulty: "MEDIUM",
    instructions: "Обсмажте м'ясо в казані з олією, додайте цибулю та моркву.\nЗасипте промитий рис, залийте водою на 1 см вище.\nТомте під кришкою 40 хв.",
    items: [
      ["Яловичина", 500], ["Рис", 400], ["Морква", 300], ["Цибуля", 200], ["Олія соняшникова", 80],
      ["Часник", 4], ["Сіль", 1.5], ["Перець чорний", 0.5], ["Лавровий лист", 2],
    ],
  },
  {
    title: "Гречана каша з грибами",
    dish: "hrechka", author: "maria", prepMinutes: 35, servings: 3, difficulty: "EASY",
    instructions: "Відваріть гречку.\nОбсмажте гриби з цибулею, змішайте з кашею.",
    items: [
      ["Гречка", 200], ["Гриби шампіньйони", 300], ["Цибуля", 100], ["Олія соняшникова", 30], ["Сіль", 0.5],
    ],
  },
  {
    title: "Домашні котлети зі свинини й яловичини",
    dish: "kotlety", author: "maria", prepMinutes: 50, servings: 4, difficulty: "EASY",
    instructions: "Змішайте фарш з цибулею, яйцем, молоком і часником.\nСформуйте котлети, обваляйте в борошні.\nСмажте з обох боків до золотистої скоринки.",
    items: [
      ["Свинина", 300], ["Яловичина", 200], ["Цибуля", 100], ["Яйце", 1], ["Молоко", 50], ["Часник", 2],
      ["Борошно", 40], ["Олія соняшникова", 50], ["Сіль", 1],
    ],
  },
  {
    title: "Спагеті карбонара",
    dish: "spagety", author: "denys", prepMinutes: 25, servings: 2, difficulty: "EASY",
    instructions: "Відваріть спагеті.\nОбсмажте бекон із часником.\nЗмішайте яйця з пармезаном і перцем, додайте до гарячої пасти поза вогнем.",
    items: [
      ["Спагеті", 200], ["Бекон", 100], ["Яйце", 2], ["Пармезан", 50], ["Часник", 1], ["Перець чорний", 0.25],
    ],
  },
  {
    title: "Спагеті з грибами та вершками",
    dish: "spagety", author: "olena", prepMinutes: 30, servings: 3, difficulty: "EASY",
    instructions: "Обсмажте гриби з часником.\nВлийте вершки й протушкуйте 5 хв.\nЗмішайте з відвареними спагеті та пармезаном.",
    items: [
      ["Спагеті", 250], ["Гриби шампіньйони", 250], ["Вершки 20%", 150], ["Часник", 2], ["Пармезан", 30], ["Сіль", 0.5],
    ],
  },
  {
    title: "Спагеті з беконом і сметаною",
    dish: "spagety", author: "iryna", prepMinutes: 25, servings: 2, difficulty: "EASY",
    instructions: "Обсмажте бекон із цибулею.\nДодайте сметану й прогрійте.\nЗмішайте зі спагеті.",
    items: [
      ["Спагеті", 200], ["Бекон", 150], ["Сметана", 100], ["Цибуля", 60], ["Сіль", 0.5],
    ],
  },
  {
    title: "Оладки на кефірі",
    dish: "oladky", author: "iryna", prepMinutes: 20, servings: 3, difficulty: "EASY",
    instructions: "Змішайте кефір з яйцем і цукром.\nДодайте борошно з содою.\nСмажте на розігрітій олії з двох боків.",
    items: [
      ["Кефір", 250], ["Яйце", 1], ["Борошно", 200], ["Цукор", 30], ["Сода", 0.5], ["Олія соняшникова", 20], ["Сіль", 0.25],
    ],
  },
  {
    title: "Оладки з яблуками",
    dish: "oladky", author: "maria", prepMinutes: 25, servings: 3, difficulty: "EASY",
    instructions: "Натріть яблука, змішайте з кефірним тістом.\nСмажте ложкою на олії до рум'яності.",
    items: [
      ["Кефір", 250], ["Яйце", 1], ["Борошно", 200], ["Яблуко", 2], ["Цукор", 40], ["Сода", 0.5], ["Олія соняшникова", 30],
    ],
  },
  {
    title: "Пампушки з часником",
    dish: "pampushky", author: "taras", prepMinutes: 120, servings: 8, difficulty: "MEDIUM",
    instructions: "Замісіть тісто з кефіру, борошна та соди, дайте 30 хв.\nСформуйте пампушки, випікайте 20 хв при 200 °C.\nЗмішайте часник, олію й кріп для поливу.",
    items: [
      ["Борошно", 500], ["Кефір", 250], ["Цукор", 20], ["Сода", 0.5], ["Сіль", 0.5], ["Олія соняшникова", 30], ["Часник", 6], ["Кріп", 20],
    ],
  },
  {
    title: "Домашній хліб на молоці",
    dish: "khlib", author: "maria", prepMinutes: 150, servings: 8, difficulty: "HARD",
    instructions: "Замісіть тісто з молока, борошна, цукру, солі й олії.\nДайте піднятися 1 год.\nСформуйте хліб і випікайте 40 хв при 220 °C.",
    items: [
      ["Борошно", 600], ["Молоко", 300], ["Цукор", 10], ["Сіль", 1], ["Олія соняшникова", 30],
    ],
  },
  {
    title: "Яблучна шарлотка",
    dish: "sharlotka", author: "iryna", prepMinutes: 60, servings: 8, difficulty: "EASY",
    instructions: "Збийте яйця з цукром і ванільним цукром, додайте борошно.\nЯблука нарізати, викласти у форму, залити тістом.\nВипікайте 40 хв при 180 °C.",
    items: [
      ["Яйце", 4], ["Цукор", 150], ["Борошно", 150], ["Яблуко", 5], ["Ванільний цукор", 1], ["Масло вершкове", 50],
    ],
  },
  {
    title: "Шарлотка з вишнею",
    dish: "sharlotka", author: "olena", prepMinutes: 60, servings: 8, difficulty: "EASY",
    instructions: "Збийте яйця з цукром, додайте борошно з содою.\nВикладіть вишню у форму, залийте тістом.\nВипікайте 40 хв при 180 °C.",
    items: [
      ["Яйце", 3], ["Цукор", 120], ["Борошно", 130], ["Вишня", 300, "без кісточок"], ["Масло вершкове", 40], ["Сода", 0.5],
    ],
  },
  {
    title: "Медовик",
    dish: "medovyk", author: "maria", prepMinutes: 180, servings: 10, difficulty: "HARD",
    instructions: "Замісіть тісто з яєць, меду, масла, цукру й борошна.\nРозкачайте 8 коржів і випечіть.\nЗбийте сметану з цукром і проміжніть коржі.",
    items: [
      ["Борошно", 500], ["Яйце", 3], ["Цукор", 150], ["Мед", 3], ["Масло вершкове", 150], ["Сода", 1], ["Сметана", 700],
    ],
  },
  {
    title: "Медовик спрощений",
    dish: "medovyk", author: "denys", prepMinutes: 90, servings: 8, difficulty: "MEDIUM",
    instructions: "Змішайте мед із маслом і яйцями, додайте борошно з содою.\nВипечіть один великий корж.\nРозріжте на три частини й проміжніть збитою сметаною з цукром.",
    items: [
      ["Борошно", 400], ["Яйце", 2], ["Мед", 2], ["Цукор", 100], ["Масло вершкове", 100], ["Сода", 0.5], ["Сметана", 500],
    ],
  },
  {
    title: "Шоколадний брауні",
    dish: "brownie", author: "olena", prepMinutes: 40, servings: 8, difficulty: "EASY",
    instructions: "Розтопіть масло з цукром і какао.\nДодайте яйця й борошно.\nВипікайте 25 хв при 180 °C.",
    items: [
      ["Масло вершкове", 150], ["Цукор", 200], ["Яйце", 2], ["Борошно", 100], ["Какао", 3], ["Ванільний цукор", 1],
    ],
  },
  {
    title: "Шоколадний кекс на молоці",
    dish: "kex", author: "olena", prepMinutes: 50, servings: 8, difficulty: "EASY",
    instructions: "Змішайте сухі інгредієнти.\nОкремо змішайте молоко, яйця й олію.\nПоєднайте та випікайте 35 хв при 180 °C.",
    items: [
      ["Борошно", 200], ["Какао", 2], ["Цукор", 150], ["Яйце", 2], ["Молоко", 150], ["Олія соняшникова", 80], ["Сода", 0.5], ["Ванільний цукор", 1],
    ],
  },
  {
    title: "Вінегрет з квашеною капустою",
    dish: "vinehret", author: "olena", prepMinutes: 70, servings: 6, difficulty: "EASY",
    instructions: "Відваріть буряк, картоплю та моркву, нарізати кубиками.\nЗмішайте з квашеною капустою, цибулею та олією.",
    items: [
      ["Буряк", 250], ["Картопля", 200], ["Морква", 120], ["Капуста квашена", 150], ["Цибуля", 60], ["Олія соняшникова", 30],
    ],
  },
  {
    title: "Вінегрет класичний",
    dish: "vinehret", author: "iryna", prepMinutes: 60, servings: 6, difficulty: "EASY",
    instructions: "Відваріть овочі, нарізати кубиками.\nЗмішайте з огірками й олією.",
    items: [
      ["Буряк", 300], ["Картопля", 250], ["Морква", 150], ["Огірок", 150, "солоний"], ["Цибуля", 100], ["Олія соняшникова", 40], ["Сіль", 0.5],
    ],
  },
  {
    title: "Оселедець під шубою",
    description: "Багатошарова закуска.",
    dish: "oseledets", author: "denys", prepMinutes: 60, servings: 6, difficulty: "MEDIUM",
    instructions: "Відваріть і натріть овочі та яйця окремо.\nШарами викладіть оселедець, цибулю, картоплю, моркву, яйця, буряк і майонез.",
    items: [
      ["Оселедець", 1], ["Картопля", 300], ["Морква", 150], ["Буряк", 250], ["Яйце", 3], ["Цибуля", 100], ["Майонез", 150],
    ],
  },
  {
    title: "Салат Цезар з куркою",
    dish: "tsezar", author: "olena", prepMinutes: 25, servings: 2, difficulty: "EASY",
    instructions: "Обсмажте курку до готовності й нарізати.\nВикладіть листя, помідори, курку та пармезан.\nЗаправте майонезом з лимонним соком і часником.",
    items: [
      ["Курка (філе)", 200], ["Салат листовий", 150], ["Помідор", 150], ["Пармезан", 50], ["Майонез", 80], ["Часник", 1], ["Лимон", 1, "сік"],
    ],
  },
  {
    title: "Салат з куркою та огірками",
    dish: "salad_chicken", author: "denys", prepMinutes: 30, servings: 3, difficulty: "EASY",
    instructions: "Відваріть курку.\nНарізати соломкою разом з огірками й помідорами.\nЗаправте майонезом, посипте зеленню.",
    items: [
      ["Курка (філе)", 250], ["Огірок", 150], ["Помідор", 150], ["Майонез", 60], ["Петрушка", 10], ["Сіль", 0.5],
    ],
  },
  {
    title: "Овочевий салат з перцем",
    dish: "salad", author: "olena", prepMinutes: 15, servings: 4, difficulty: "EASY",
    instructions: "Нарізати овочі, посолити.\nЗаправити олією та посипати кропом.",
    items: [
      ["Огірок", 200], ["Помідор", 300], ["Перець болгарський", 1], ["Цибуля", 40], ["Олія соняшникова", 30], ["Кріп", 15], ["Сіль", 0.5],
    ],
  },
  {
    title: "Узвар із сухофруктів",
    dish: "uzvar", author: "olena", prepMinutes: 40, servings: 6, difficulty: "EASY",
    instructions: "Залийте сухофрукти водою, варіть 20 хв.\nДодайте яблука, цукор і журавлину.\nНастоюйте 1 год.",
    items: [
      ["Сухофрукти", 300], ["Вода", 2000], ["Цукор", 80], ["Яблуко", 2], ["Журавлина", 50],
    ],
  },
  {
    title: "Журавлинний морс",
    dish: "moors", author: "denys", prepMinutes: 10, servings: 4, difficulty: "EASY",
    instructions: "Розімніть журавлину.\nЗалийте водою з цукром, процідіть.\nДодайте лимонний сік.",
    items: [
      ["Журавлина", 200], ["Цукор", 100], ["Вода", 1000], ["Лимон", 1, "сік"],
    ],
  },
  {
    title: "Яблучний компот",
    dish: "kompot", author: "maria", prepMinutes: 35, servings: 6, difficulty: "EASY",
    instructions: "Яблука нарізати, сухофрукти промити.\nЗалийте водою, варіть 20 хв.\nДодайте цукор.",
    items: [
      ["Яблуко", 3], ["Сухофрукти", 200], ["Цукор", 100], ["Вода", 2000],
    ],
  },
  {
    title: "Хумус із нуту",
    dish: "khumus", author: "olena", prepMinutes: 15, servings: 4, difficulty: "EASY",
    instructions: "Подрібніть нут з часником, лимонним соком і олією до однорідності.\nПосоліть за смаком.",
    items: [
      ["Нут", 400, "відварений"], ["Оливкова олія", 50], ["Часник", 2], ["Лимон", 1, "сік"], ["Сіль", 0.5],
    ],
  },
  {
    title: "Запечені кабачки з сиром",
    dish: "kabachky", author: "maria", prepMinutes: 35, servings: 4, difficulty: "EASY",
    instructions: "Нарізати кабачки кружечками.\nВикласти у форму з помідорами, посипати сиром.\nЗапікати 25 хв при 200 °C.",
    items: [
      ["Кабачок", 2], ["Пармезан", 80], ["Помідор", 200], ["Часник", 2], ["Оливкова олія", 30], ["Сіль", 0.5],
    ],
  },
  {
    title: "Запечена картопля з пармезаном",
    dish: "zapech", author: "iryna", prepMinutes: 50, servings: 4, difficulty: "EASY",
    instructions: "Розріжте картоплю часточками.\nЗмішайте з олією, часником і сіллю.\nЗапікайте 35 хв при 200 °C, посипте пармезаном.",
    items: [
      ["Картопля", 1000], ["Пармезан", 60], ["Оливкова олія", 40], ["Часник", 3], ["Сіль", 1],
    ],
  },
  {
    title: "Курка з картоплею в духовці",
    dish: "kurka", author: "maria", prepMinutes: 70, servings: 4, difficulty: "EASY",
    instructions: "Наріжте курку та картоплю.\nЗмішайте з цибулею, часником, олією, сіллю й лавровим листом.\nЗапікайте 50 хв при 200 °C.",
    items: [
      ["Курка (філе)", 800], ["Картопля", 800], ["Цибуля", 150], ["Часник", 4], ["Олія соняшникова", 40], ["Сіль", 1], ["Лавровий лист", 2],
    ],
  },
  {
    title: "Рис з овочами",
    dish: "plov", author: "olena", prepMinutes: 40, servings: 4, difficulty: "EASY",
    instructions: "Обсмажте моркву з цибулею та перцем.\nДодайте промитий рис і воду.\nВаріть під кришкою 20 хв.",
    items: [
      ["Рис", 300], ["Морква", 150], ["Цибуля", 100], ["Перець болгарський", 1], ["Олія соняшникова", 30], ["Сіль", 0.5],
    ],
  },
  {
    title: "Курячий суп з рисом",
    dish: "lokshyna", author: "denys", prepMinutes: 60, servings: 4, difficulty: "EASY",
    instructions: "Варіть курку 40 хв.\nДодайте картоплю, моркву й рис.\nВаріть ще 15 хв і посипте зеленню.",
    items: [
      ["Курка (філе)", 300], ["Рис", 100], ["Картопля", 200], ["Морква", 80], ["Цибуля", 60], ["Сіль", 1],
    ],
  },
  {
    title: "Вареники з вишнями на кефірі",
    dish: "vareniky", author: "denys", prepMinutes: 80, servings: 4, difficulty: "MEDIUM",
    instructions: "Замісіть тісто з кефіру, борошна й солі.\nВиріжте кружальця, виложіть вишні з цукром, заліпіть.\nВаріть 4 хв після спливання.",
    items: [
      ["Борошно", 350], ["Кефір", 200], ["Вишня", 500, "без кісточок"], ["Цукор", 100], ["Сметана", 80, "для подачі"],
    ],
  },
  {
    title: "Вареники з сиром",
    dish: "vareniky", author: "olena", prepMinutes: 70, servings: 4, difficulty: "MEDIUM",
    instructions: "Змішайте сир із цукром і яйцем.\nЗамісіть тісто з борошна, молока та солі.\nЗаліпіть вареники й варіть 5 хв після спливання.",
    items: [
      ["Борошно", 400], ["Яйце", 1], ["Сир кисломолочний", 300], ["Цукор", 30], ["Молоко", 200], ["Сметана", 100, "для подачі"], ["Сіль", 0.5],
    ],
  },
  {
    title: "Вареники з м'ясом",
    dish: "vareniky", author: "maria", prepMinutes: 90, servings: 6, difficulty: "MEDIUM",
    instructions: "Змішайте фарш з цибулею і сіллю.\nЗамісіть тісто з борошна, яйця й молока.\nЗаліпіть вареники з начинкою і варіть 6 хв.",
    items: [
      ["Свинина", 300], ["Цибуля", 150], ["Борошно", 400], ["Яйце", 1], ["Молоко", 200], ["Сіль", 1],
    ],
  },
  {
    title: "Вареники з капустою",
    dish: "vareniky", author: "iryna", prepMinutes: 80, servings: 5, difficulty: "MEDIUM",
    instructions: "Тушкуйте капусту з цибулею 20 хв.\nЗамісіть тісто, заліпіть вареники з капустою.\nВаріть 5 хв після спливання.",
    items: [
      ["Борошно", 400], ["Яйце", 1], ["Молоко", 200], ["Капуста", 400], ["Цибуля", 100], ["Олія соняшникова", 30], ["Сіль", 1],
    ],
  },
  {
    title: "Борщ швидкий",
    dish: "borshch", author: "maria", prepMinutes: 45, servings: 4, difficulty: "EASY",
    instructions: "Відваріть бульйон з картоплею.\nДодайте буряк, томат і обсмажену цибулю з морквою.\nНаприкінці додайте капусту та часник. Подавайте зі сметаною.",
    items: [
      ["Вода", 1500], ["Буряк", 200], ["Капуста", 200], ["Картопля", 250], ["Цибуля", 80], ["Морква", 80],
      ["Томатна паста", 1], ["Олія соняшникова", 20], ["Часник", 2], ["Сметана", 80, "для подачі"],
    ],
  },
  {
    title: "Борщ з яловичиною",
    dish: "borshch", author: "denys", prepMinutes: 150, servings: 8, difficulty: "HARD",
    instructions: "Відваріть яловичину 1,5 год.\nОбсмажте буряк, моркву та цибулю з томатною пастою.\nДодайте картоплю й капусту у бульйон, варіть 15 хв.\nДодайте засмажку та часник.",
    items: [
      ["Яловичина", 600], ["Буряк", 350], ["Капуста", 300], ["Картопля", 400], ["Морква", 150], ["Цибуля", 100],
      ["Томатна паста", 2], ["Часник", 3], ["Сіль", 1], ["Вода", 2000],
    ],
  },
  {
    title: "Котлети з куркою",
    dish: "kotlety", author: "iryna", prepMinutes: 40, servings: 4, difficulty: "EASY",
    instructions: "Пропустіть курку через м'ясорубку з цибулею.\nДодайте яйце й сіль.\nСформуйте котлети з маслом всередині й смажте з обох боків.",
    items: [
      ["Курка (філе)", 500], ["Цибуля", 80], ["Яйце", 1], ["Борошно", 40], ["Масло вершкове", 40], ["Сіль", 1],
    ],
  },
  {
    title: "Гречана каша з маслом",
    dish: "hrechka", author: "olena", prepMinutes: 25, servings: 3, difficulty: "EASY",
    instructions: "Промийте гречку, залийте водою 1:2.\nВаріть 20 хв.\nЗаправте маслом і сіллю.",
    items: [
      ["Гречка", 200], ["Вода", 400], ["Масло вершкове", 30], ["Сіль", 0.5],
    ],
  },
  {
    title: "Сирники з медом",
    dish: "syrnyky", author: "olena", prepMinutes: 25, servings: 3, difficulty: "EASY",
    instructions: "Змішайте сир, яйце, борошно й мед.\nСформуйте кружечки.\nСмажте на маслі по 3 хв з кожного боку.",
    items: [
      ["Сир кисломолочний", 400], ["Яйце", 1], ["Борошно", 80], ["Мед", 2], ["Масло вершкове", 20],
    ],
  },
  {
    title: "Сирники з вишнею",
    dish: "syrnyky", author: "maria", prepMinutes: 30, servings: 3, difficulty: "EASY",
    instructions: "Змішайте сир із цукром і яйцем, додайте борошна.\nВсередину покладіть вишню, сформуйте сирники.\nСмажте на маслі.",
    items: [
      ["Сир кисломолочний", 500], ["Яйце", 1], ["Цукор", 50], ["Борошно", 60], ["Вишня", 150, "без кісточок"], ["Масло вершкове", 30],
    ],
  },
  {
    title: "Спагеті з куркою та помідорами",
    dish: "spagety", author: "denys", prepMinutes: 30, servings: 3, difficulty: "EASY",
    instructions: "Обсмажте курку з часником.\nДодайте помідори.\nЗмішайте з відвареними спагеті та пармезаном.",
    items: [
      ["Спагеті", 250], ["Курка (філе)", 200], ["Помідор", 200], ["Часник", 2], ["Пармезан", 30], ["Оливкова олія", 20], ["Сіль", 0.5],
    ],
  },
  {
    title: "Вареники з картоплею на сметані",
    dish: "vareniky", author: "iryna", prepMinutes: 90, servings: 5, difficulty: "MEDIUM",
    instructions: "Зваріть картоплю, зробіть пюре з цибулею.\nЗамісіть тісто, заліпіть вареники.\nПодавайте з підсмаженою сметаною.",
    items: [
      ["Борошно", 400], ["Яйце", 1], ["Картопля", 500], ["Цибуля", 100], ["Сметана", 120], ["Молоко", 200], ["Сіль", 1],
    ],
  },
];

// Повертає id або кидає зрозумілу помилку, якщо в seed є опечатка в назві
function need(map: Record<string, number>, key: string, what: string): number {
  const id: number | undefined = map[key];
  if (id === undefined) throw new Error(`Не знайдено ${what}: "${key}"`);
  return id;
}

async function main() {
  await prisma.recipeIngredient.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.ingredient.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await prisma.ingredient.createMany({ data: ingredients.map(([name, unit]) => ({ name, unit })) });
  const ingredientIds: Record<string, number> = Object.fromEntries(
    (await prisma.ingredient.findMany()).map((i) => [i.name, i.id]),
  );

  const userIds: Record<string, number> = {};
  for (const u of users) {
    const created = await prisma.user.create({
      data: { name: u.name, email: u.email, bio: u.bio, passwordHash },
    });
    userIds[u.key] = created.id;
  }

  const dishIds: Record<string, number> = {};
  for (const d of dishes) {
    const created = await prisma.dish.create({
      data: {
        name: d.name,
        category: d.category,
        description: d.description ?? null,
        ownerId: need(userIds, d.owner, "користувача"),
      },
    });
    dishIds[d.key] = created.id;
  }

  for (const r of recipes) {
    await prisma.recipe.create({
      data: {
        title: r.title,
        description: r.description ?? null,
        instructions: r.instructions,
        prepMinutes: r.prepMinutes,
        servings: r.servings,
        difficulty: r.difficulty,
        dishId: need(dishIds, r.dish, "страву"),
        authorId: need(userIds, r.author, "користувача"),
        ingredients: {
          create: r.items.map(([name, quantity, note]) => ({
            ingredientId: need(ingredientIds, name, "інгредієнт"),
            quantity,
            note: note ?? null,
          })),
        },
      },
    });
  }

  const [userCount, dishCount, ingredientCount, recipeCount, linkCount] = await Promise.all([
    prisma.user.count(),
    prisma.dish.count(),
    prisma.ingredient.count(),
    prisma.recipe.count(),
    prisma.recipeIngredient.count(),
  ]);
  console.log(
    `Seeded users/dishes/ingredients/recipes/recipeIngredients: ${userCount}/${dishCount}/${ingredientCount}/${recipeCount}/${linkCount}`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
