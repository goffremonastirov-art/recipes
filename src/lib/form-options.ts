import { prisma } from "@/lib/prisma";

export async function getRecipeFormOptions() {
  const [dishes, ingredients] = await Promise.all([
    prisma.dish.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.ingredient.findMany({ select: { id: true, name: true, unit: true }, orderBy: { name: "asc" } }),
  ]);
  return { dishes, ingredients };
}
