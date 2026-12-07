import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RecipeForm } from "@/components/RecipeForm";
import { getRecipeFormOptions } from "@/lib/form-options";
import { requireUser } from "@/lib/auth";

export default async function EditRecipePage({ params }: PageProps<"/recipes/[id]/edit">) {
  const user = await requireUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [recipe, options] = await Promise.all([
    prisma.recipe.findUnique({
      where: { id, authorId: user.id },
      include: { ingredients: { select: { ingredientId: true, quantity: true, note: true } } },
    }),
    getRecipeFormOptions(),
  ]);
  if (!recipe) notFound();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Редагування: {recipe.title}</h1>
      <RecipeForm {...options} initial={recipe} />
    </div>
  );
}
