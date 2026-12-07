import Link from "next/link";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Difficulty } from "@/generated/prisma/enums";
import { difficultyLabels } from "@/lib/labels";
import { RecipeGrid, recipeCardSelect } from "@/components/RecipeCard";

type Search = { q?: string; dish?: string; ingredient?: string; author?: string; difficulty?: string };

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Рецепти</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-stone-200" />}>
        <Catalog searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </div>
  );
}

async function Catalog({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const where: Prisma.RecipeWhereInput = {};
  if (sp.q) {
    where.OR = [
      { title: { contains: sp.q, mode: "insensitive" } },
      { description: { contains: sp.q, mode: "insensitive" } },
    ];
  }
  if (sp.dish) where.dishId = Number(sp.dish);
  if (sp.author) where.authorId = Number(sp.author);
  if (sp.ingredient) where.ingredients = { some: { ingredientId: Number(sp.ingredient) } };
  if (sp.difficulty && sp.difficulty in difficultyLabels) where.difficulty = sp.difficulty as Difficulty;

  const [recipes, dishes, ingredients, users] = await Promise.all([
    prisma.recipe.findMany({ where, select: recipeCardSelect, orderBy: { createdAt: "desc" } }),
    prisma.dish.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.ingredient.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.user.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const hasFilters = Object.values(sp).some(Boolean);

  return (
    <>
      <form className="card grid gap-3 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <input name="q" defaultValue={sp.q} placeholder="Пошук за назвою…" className="input lg:col-span-2" />
        <select name="dish" defaultValue={sp.dish ?? ""} className="input">
          <option value="">Усі страви</option>
          {dishes.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select name="ingredient" defaultValue={sp.ingredient ?? ""} className="input">
          <option value="">Будь-який інгредієнт</option>
          {ingredients.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
        <select name="author" defaultValue={sp.author ?? ""} className="input">
          <option value="">Усі автори</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
        <select name="difficulty" defaultValue={sp.difficulty ?? ""} className="input">
          <option value="">Будь-яка складність</option>
          {Object.entries(difficultyLabels).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <div className="flex gap-2 lg:col-span-6">
          <button className="btn">Знайти</button>
          {hasFilters && <Link href="/" className="btn-ghost">Скинути</Link>}
          <span className="ml-auto self-center text-sm text-stone-500">Знайдено: {recipes.length}</span>
        </div>
      </form>
      <RecipeGrid recipes={recipes} />
    </>
  );
}
