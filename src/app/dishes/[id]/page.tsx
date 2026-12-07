import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteDish } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { RecipeGrid, recipeCardSelect } from "@/components/RecipeCard";
import { categoryLabels } from "@/lib/labels";
import { getCurrentUser } from "@/lib/auth";

export default async function DishPage({ params }: PageProps<"/dishes/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [dish, currentUser] = await Promise.all([
    prisma.dish.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true } },
        recipes: { select: recipeCardSelect, orderBy: { createdAt: "desc" } },
      },
    }),
    getCurrentUser(),
  ]);
  if (!dish) notFound();
  const isOwner = currentUser?.id === dish.ownerId;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1 space-y-2">
          <span className="chip">{categoryLabels[dish.category]}</span>
          <h1 className="text-3xl font-bold">{dish.name}</h1>
          {dish.description && <p className="text-stone-600">{dish.description}</p>}
          <p className="text-sm text-stone-500">
            Додав(ла):{" "}
            <Link href={`/users/${dish.owner.id}`} className="font-medium text-amber-700 hover:underline">
              {dish.owner.name}
            </Link>
          </p>
        </div>
        <div className="flex gap-2">
          {currentUser && <Link href={`/recipes/new?dish=${dish.id}`} className="btn">+ Рецепт</Link>}
          {isOwner && (
            <DeleteButton
              action={deleteDish.bind(null, dish.id)}
              confirmText={`Видалити страву «${dish.name}» разом з ${dish.recipes.length} рецептами?`}
            />
          )}
        </div>
      </div>
      <h2 className="text-lg font-semibold">Рецепти ({dish.recipes.length})</h2>
      <RecipeGrid recipes={dish.recipes} />
    </div>
  );
}
