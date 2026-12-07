import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteIngredient } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { RecipeGrid, recipeCardSelect } from "@/components/RecipeCard";

export default async function IngredientPage({ params }: PageProps<"/ingredients/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const ingredient = await prisma.ingredient.findUnique({
    where: { id },
    include: {
      recipes: {
        include: { recipe: { select: recipeCardSelect } },
        orderBy: { recipe: { createdAt: "desc" } },
      },
    },
  });
  if (!ingredient) notFound();
  const used = ingredient.recipes.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{ingredient.name}</h1>
          <p className="text-stone-500">Одиниця виміру: {ingredient.unit}</p>
        </div>
        {(await getCurrentUser()) && (
          <DeleteButton
            action={deleteIngredient.bind(null, ingredient.id)}
            confirmText={`Видалити інгредієнт «${ingredient.name}»?`}
            disabled={used > 0}
            title={used > 0 ? "Спершу приберіть інгредієнт з усіх рецептів" : undefined}
          />
        )}
      </div>
      <h2 className="text-lg font-semibold">Використовується в рецептах ({used})</h2>
      <RecipeGrid recipes={ingredient.recipes.map((ri) => ri.recipe)} />
    </div>
  );
}
