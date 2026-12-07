import type { Difficulty, DishCategory } from "@/generated/prisma/enums";

export const categoryLabels: Record<DishCategory, string> = {
  SOUP: "Супи",
  MAIN: "Основні страви",
  SALAD: "Салати",
  DESSERT: "Десерти",
  BAKERY: "Випічка",
  DRINK: "Напої",
  SNACK: "Закуски",
};

export const difficultyLabels: Record<Difficulty, string> = {
  EASY: "Легко",
  MEDIUM: "Середньо",
  HARD: "Складно",
};

export function formatQty(n: number) {
  return Number.isInteger(n) ? String(n) : n.toLocaleString("uk-UA", { maximumFractionDigits: 2 });
}
