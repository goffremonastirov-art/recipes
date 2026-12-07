import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { categoryLabels } from "@/lib/labels";

export default async function DishesPage() {
  const dishes = await prisma.dish.findMany({
    include: { owner: { select: { name: true } }, _count: { select: { recipes: true } } },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Страви</h1>
        <Link href="/account" className="btn-ghost">+ Додати страву в кабінеті</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dishes.map((d) => (
          <Link key={d.id} href={`/dishes/${d.id}`} className="card block transition hover:border-amber-300">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{d.name}</h2>
              <span className="chip">{categoryLabels[d.category]}</span>
            </div>
            {d.description && <p className="mt-2 text-sm text-stone-600">{d.description}</p>}
            <p className="mt-3 flex justify-between text-xs text-stone-500">
              <span>Рецептів: {d._count.recipes}</span>
              <span>👤 {d.owner.name}</span>
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
