import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteRecipe } from "@/app/actions";
import { DeleteButton } from "@/components/DeleteButton";
import { getCurrentUser } from "@/lib/auth";
import { categoryLabels, difficultyLabels, formatQty } from "@/lib/labels";

export default async function RecipePage({ params }: PageProps<"/recipes/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [recipe, currentUser] = await Promise.all([
    prisma.recipe.findUnique({
      where: { id },
      include: {
        dish: true,
        author: { select: { id: true, name: true } },
        ingredients: { include: { ingredient: true }, orderBy: { ingredient: { name: "asc" } } },
      },
    }),
    getCurrentUser(),
  ]);
  if (!recipe) notFound();

  const steps = recipe.instructions.split("\n").map((s) => s.trim()).filter(Boolean);

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="flex-1 space-y-2">
          <Link href={`/dishes/${recipe.dish.id}`} className="chip hover:bg-amber-200">
            {recipe.dish.name} · {categoryLabels[recipe.dish.category]}
          </Link>
          <h1 className="text-3xl font-bold">{recipe.title}</h1>
          {recipe.description && <p className="text-stone-600">{recipe.description}</p>}
          <p className="text-sm text-stone-500">
            Автор:{" "}
            <Link href={`/users/${recipe.author.id}`} className="font-medium text-amber-700 hover:underline">
              {recipe.author.name}
            </Link>
          </p>
        </div>
        {currentUser?.id === recipe.authorId && (
          <div className="flex gap-2">
            <Link href={`/recipes/${recipe.id}/edit`} className="btn-ghost">Редагувати</Link>
            <DeleteButton action={deleteRecipe.bind(null, recipe.id)} confirmText="Видалити цей рецепт?" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-3 sm:max-w-md">
        <Stat label="Час" value={`${recipe.prepMinutes} хв`} />
        <Stat label="Порцій" value={String(recipe.servings)} />
        <Stat label="Складність" value={difficultyLabels[recipe.difficulty]} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <section className="card h-fit">
          <h2 className="mb-3 font-semibold">Інгредієнти</h2>
          <ul className="divide-y divide-stone-100">
            {recipe.ingredients.map((ri) => (
              <li key={ri.ingredientId} className="flex justify-between gap-3 py-2 text-sm">
                <span>
                  <Link href={`/ingredients/${ri.ingredientId}`} className="hover:text-amber-700">
                    {ri.ingredient.name}
                  </Link>
                  {ri.note && <span className="text-stone-400"> — {ri.note}</span>}
                </span>
                <span className="whitespace-nowrap font-medium">
                  {formatQty(ri.quantity)} {ri.ingredient.unit}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">Приготування</h2>
          <ol className="space-y-3">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-800">
                  {i + 1}
                </span>
                <p className="pt-0.5">{s}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3 text-center">
      <div className="text-xs text-stone-500">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}
