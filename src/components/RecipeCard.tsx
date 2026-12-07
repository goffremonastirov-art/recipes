import Link from "next/link";
import { difficultyLabels } from "@/lib/labels";
import type { Difficulty } from "@/generated/prisma/enums";

export type RecipeCardData = {
  id: number;
  title: string;
  description: string | null;
  prepMinutes: number;
  servings: number;
  difficulty: Difficulty;
  dish: { id: number; name: string };
  author: { id: number; name: string };
  _count: { ingredients: number };
};

export const recipeCardSelect = {
  id: true,
  title: true,
  description: true,
  prepMinutes: true,
  servings: true,
  difficulty: true,
  dish: { select: { id: true, name: true } },
  author: { select: { id: true, name: true } },
  _count: { select: { ingredients: true } },
} as const;

export function RecipeCard({ r }: { r: RecipeCardData }) {
  return (
    <article className="card flex flex-col gap-3 transition hover:border-amber-300 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span className="chip">{r.dish.name}</span>
        <span className="text-xs text-stone-500">{difficultyLabels[r.difficulty]}</span>
      </div>
      <Link href={`/recipes/${r.id}`} className="text-lg font-semibold leading-snug hover:text-amber-700">
        {r.title}
      </Link>
      {r.description && <p className="line-clamp-2 text-sm text-stone-600">{r.description}</p>}
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
        <span>⏱ {r.prepMinutes} хв</span>
        <span>🍽 {r.servings} порц.</span>
        <span>🥕 {r._count.ingredients} інгр.</span>
        <Link href={`/users/${r.author.id}`} className="ml-auto hover:text-amber-700">
          👤 {r.author.name}
        </Link>
      </div>
    </article>
  );
}

export function RecipeGrid({ recipes }: { recipes: RecipeCardData[] }) {
  if (recipes.length === 0) {
    return <p className="card text-center text-stone-500">Рецептів не знайдено.</p>;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {recipes.map((r) => (
        <RecipeCard key={r.id} r={r} />
      ))}
    </div>
  );
}
