import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RecipeGrid, recipeCardSelect } from "@/components/RecipeCard";

/** Публічний профіль автора (без email і керування) */
export default async function AuthorPage({ params }: PageProps<"/users/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      name: true,
      bio: true,
      recipes: { select: recipeCardSelect, orderBy: { createdAt: "desc" } },
    },
  });
  if (!user) notFound();
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-amber-100 text-xl font-semibold text-amber-800">
          {initials}
        </div>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-stone-400">Автор</p>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          {user.bio && <p className="mt-1 text-stone-600">{user.bio}</p>}
        </div>
      </div>
      <h2 className="text-lg font-semibold">Рецепти автора ({user.recipes.length})</h2>
      <RecipeGrid recipes={user.recipes} />
    </div>
  );
}
