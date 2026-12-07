import { RecipeForm } from "@/components/RecipeForm";
import { getRecipeFormOptions } from "@/lib/form-options";
import { requireUser } from "@/lib/auth";

export default async function NewRecipePage({ searchParams }: PageProps<"/recipes/new">) {
  await requireUser();
  const { dish } = await searchParams;
  const options = await getRecipeFormOptions();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Новий рецепт</h1>
      <RecipeForm {...options} defaultDishId={typeof dish === "string" ? Number(dish) : undefined} />
    </div>
  );
}
