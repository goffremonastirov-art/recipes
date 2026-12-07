"use client";

import { startTransition, useActionState, useState } from "react";
import { saveRecipe, type FormState } from "@/app/actions";
import { difficultyLabels } from "@/lib/labels";

type Option = { id: number; name: string };
type IngredientOption = Option & { unit: string };
type Row = { key: number; ingredientId: string; quantity: string; note: string };

export type RecipeInitial = {
  id: number;
  title: string;
  description: string | null;
  instructions: string;
  prepMinutes: number;
  servings: number;
  difficulty: keyof typeof difficultyLabels;
  dishId: number;
  ingredients: { ingredientId: number; quantity: number; note: string | null }[];
};

type Props = {
  dishes: Option[];
  ingredients: IngredientOption[];
  initial?: RecipeInitial;
  defaultDishId?: number;
};

let nextKey = 1;
const emptyRow = (): Row => ({ key: nextKey++, ingredientId: "", quantity: "", note: "" });

export function RecipeForm({ dishes, ingredients, initial, defaultDishId }: Props) {
  const action = saveRecipe.bind(null, initial?.id ?? null);
  const [state, formAction, pending] = useActionState<FormState, FormData>(action, {});
  const [rows, setRows] = useState<Row[]>(() =>
    initial?.ingredients.length
      ? initial.ingredients.map((i) => ({
          key: nextKey++,
          ingredientId: String(i.ingredientId),
          quantity: String(i.quantity),
          note: i.note ?? "",
        }))
      : [emptyRow(), emptyRow()],
  );

  const unitOf = (id: string) => ingredients.find((i) => String(i.id) === id)?.unit ?? "";
  const update = (key: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <form
      // submit manually so React doesn't reset the fields when validation fails
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => formAction(fd));
      }}
      className="grid gap-6 lg:grid-cols-[1fr_1fr]"
    >
      <section className="card space-y-4">
        <h2 className="font-semibold">Основне</h2>
        <div>
          <label className="label" htmlFor="title">Назва</label>
          <input id="title" name="title" className="input" required defaultValue={initial?.title} />
        </div>
        <div>
          <label className="label" htmlFor="description">Короткий опис</label>
          <input id="description" name="description" className="input" defaultValue={initial?.description ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="dishId">Страва</label>
          <select id="dishId" name="dishId" className="input" required defaultValue={initial?.dishId ?? defaultDishId ?? ""}>
            <option value="" disabled>— оберіть —</option>
            {dishes.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-stone-500">
            Немає потрібної страви? Створіть її в особистому кабінеті.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label" htmlFor="prepMinutes">Час, хв</label>
            <input id="prepMinutes" name="prepMinutes" type="number" min={1} className="input" defaultValue={initial?.prepMinutes ?? 30} />
          </div>
          <div>
            <label className="label" htmlFor="servings">Порцій</label>
            <input id="servings" name="servings" type="number" min={1} className="input" defaultValue={initial?.servings ?? 2} />
          </div>
          <div>
            <label className="label" htmlFor="difficulty">Складність</label>
            <select id="difficulty" name="difficulty" className="input" defaultValue={initial?.difficulty ?? "MEDIUM"}>
              {Object.entries(difficultyLabels).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="instructions">Інструкції (кожен крок з нового рядка)</label>
          <textarea id="instructions" name="instructions" rows={8} className="input" required defaultValue={initial?.instructions} />
        </div>
      </section>

      <section className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Інгредієнти</h2>
          <button type="button" className="btn-ghost" onClick={() => setRows((rs) => [...rs, emptyRow()])}>
            + Рядок
          </button>
        </div>
        <ul className="space-y-2">
          {rows.map((row) => (
            <li key={row.key} className="grid grid-cols-[1fr_6rem_auto] gap-2 sm:grid-cols-[1fr_6rem_1fr_auto]">
              <select
                name="ingredientId"
                className="input"
                value={row.ingredientId}
                onChange={(e) => update(row.key, { ingredientId: e.target.value })}
              >
                <option value="">— інгредієнт —</option>
                {ingredients.map((i) => (
                  <option key={i.id} value={i.id}>{i.name}</option>
                ))}
              </select>
              <div className="relative">
                <input
                  name="quantity"
                  inputMode="decimal"
                  placeholder="к-сть"
                  className="input pr-10"
                  value={row.quantity}
                  onChange={(e) => update(row.key, { quantity: e.target.value })}
                />
                <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs text-stone-400">
                  {unitOf(row.ingredientId)}
                </span>
              </div>
              <input
                name="note"
                placeholder="примітка"
                className="input col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto"
                value={row.note}
                onChange={(e) => update(row.key, { note: e.target.value })}
              />
              <button
                type="button"
                aria-label="Прибрати рядок"
                className="btn-ghost px-3"
                onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== row.key) : rs))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        <p className="text-xs text-stone-500">
          Немає потрібного інгредієнта? Додайте його на сторінці «Інгредієнти».
        </p>
      </section>

      <div className="flex items-center gap-4 lg:col-span-2">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "Зберігаю…" : initial ? "Зберегти зміни" : "Створити рецепт"}
        </button>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      </div>
    </form>
  );
}
