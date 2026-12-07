import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { changePassword, createDish, updateProfile } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { RecipeGrid, recipeCardSelect } from "@/components/RecipeCard";
import { categoryLabels } from "@/lib/labels";

export default async function AccountPage() {
  const user = await requireUser();
  const [recipes, dishes] = await Promise.all([
    prisma.recipe.findMany({
      where: { authorId: user.id },
      select: recipeCardSelect,
      orderBy: { createdAt: "desc" },
    }),
    prisma.dish.findMany({
      where: { ownerId: user.id },
      include: { _count: { select: { recipes: true } } },
      orderBy: { name: "asc" },
    }),
  ]);
  const initials = user.name.split(" ").map((p) => p[0]).slice(0, 2).join("");

  return (
    <div className="space-y-8">
      <section className="card flex flex-wrap items-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-full bg-amber-100 text-xl font-semibold text-amber-800">
          {initials}
        </div>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-stone-400">Особистий кабінет</p>
          <h1 className="text-2xl font-bold">{user.name}</h1>
          <p className="text-sm text-stone-500">
            {user.email} · з нами з {user.createdAt.toLocaleDateString("uk-UA")}
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <div className="text-2xl font-bold text-amber-700">{recipes.length}</div>
            <div className="text-xs text-stone-500">рецептів</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-700">{dishes.length}</div>
            <div className="text-xs text-stone-500">страв</div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Мої рецепти</h2>
          <Link href="/recipes/new" className="btn">+ Новий рецепт</Link>
        </div>
        <RecipeGrid recipes={recipes} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Мої страви</h2>
          {dishes.length === 0 ? (
            <p className="card text-stone-500">Ви ще не створили жодної страви.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {dishes.map((d) => (
                <Link key={d.id} href={`/dishes/${d.id}`} className="card block transition hover:border-amber-300">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{d.name}</span>
                    <span className="chip">{categoryLabels[d.category]}</span>
                  </div>
                  <p className="mt-2 text-xs text-stone-500">Рецептів: {d._count.recipes}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
        <aside className="card h-fit">
          <h3 className="mb-3 font-semibold">Нова страва</h3>
          <ActionForm action={createDish} submitLabel="Створити страву" successText="Страву створено ✓" className="space-y-3">
            <input name="name" placeholder="Назва" className="input" required />
            <select name="category" className="input" defaultValue="MAIN">
              {Object.entries(categoryLabels).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
            <textarea name="description" placeholder="Опис" rows={3} className="input" />
          </ActionForm>
        </aside>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h3 className="mb-3 font-semibold">Профіль</h3>
          <ActionForm action={updateProfile} submitLabel="Зберегти" resetOnSuccess={false} successText="Збережено ✓" className="space-y-3">
            <input name="name" defaultValue={user.name} className="input" required />
            <textarea name="bio" defaultValue={user.bio ?? ""} placeholder="Про себе" rows={3} className="input" />
          </ActionForm>
        </div>
        <div className="card">
          <h3 className="mb-3 font-semibold">Змінити пароль</h3>
          <ActionForm action={changePassword} submitLabel="Змінити пароль" successText="Пароль змінено ✓" className="space-y-3">
            <input name="current" type="password" placeholder="Поточний пароль" autoComplete="current-password" className="input" required />
            <input name="password" type="password" placeholder="Новий пароль (мін. 8)" minLength={8} autoComplete="new-password" className="input" required />
          </ActionForm>
        </div>
      </section>
    </div>
  );
}
