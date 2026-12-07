import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { createIngredient } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { getCurrentUser } from "@/lib/auth";

export default async function IngredientsPage() {
  const [ingredients, user] = await Promise.all([
    prisma.ingredient.findMany({
      include: { _count: { select: { recipes: true } } },
      orderBy: { name: "asc" },
    }),
    getCurrentUser(),
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <section className="space-y-4">
        <h1 className="text-2xl font-bold">Інгредієнти</h1>
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-stone-100 text-left text-stone-600">
              <tr>
                <th className="px-4 py-2 font-medium">Назва</th>
                <th className="px-4 py-2 font-medium">Одиниця</th>
                <th className="px-4 py-2 text-right font-medium">У рецептах</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ingredients.map((i) => (
                <tr key={i.id} className="hover:bg-amber-50">
                  <td className="px-4 py-2">
                    <Link href={`/ingredients/${i.id}`} className="font-medium hover:text-amber-700">{i.name}</Link>
                  </td>
                  <td className="px-4 py-2 text-stone-500">{i.unit}</td>
                  <td className="px-4 py-2 text-right">{i._count.recipes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <aside className="card h-fit">
        <h2 className="mb-3 font-semibold">Додати інгредієнт</h2>
        {user ? (
          <ActionForm action={createIngredient} submitLabel="Додати" successText="Додано ✓" className="space-y-3">
            <input name="name" placeholder="Назва" className="input" required />
            <input name="unit" placeholder="Одиниця (г, мл, шт…)" className="input" />
          </ActionForm>
        ) : (
          <p className="text-sm text-stone-600">
            <Link href="/login" className="font-medium text-amber-700 hover:underline">Увійдіть</Link>, щоб додавати
            інгредієнти.
          </p>
        )}
      </aside>
    </div>
  );
}
