"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";
import { Difficulty, DishCategory } from "@/generated/prisma/enums";
import { createSession, destroySession, requireUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export type FormState = { error?: string; ok?: boolean };

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const optStr = (fd: FormData, key: string) => str(fd, key) || null;
const int = (fd: FormData, key: string) => Number.parseInt(str(fd, key), 10);

function uniqueError(e: unknown, message: string): FormState {
  if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
    return { error: message };
  }
  throw e;
}

/* ---------- Auth / особистий кабінет ---------- */

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!name || !email.includes("@")) return { error: "Вкажіть ім'я та коректний email." };
  if (password.length < 8) return { error: "Пароль має містити щонайменше 8 символів." };
  if (password !== String(fd.get("password2") ?? "")) return { error: "Паролі не збігаються." };

  let userId: number;
  try {
    const user = await prisma.user.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
    userId = user.id;
  } catch (e) {
    return uniqueError(e, "Користувач з таким email уже існує.");
  }
  await createSession(userId);
  redirect("/account");
}

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd, "email").toLowerCase();
  const password = String(fd.get("password") ?? "");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Невірний email або пароль." };
  }
  await createSession(user.id);
  redirect("/account");
}

export async function logout() {
  await destroySession();
  redirect("/");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = str(fd, "name");
  if (!name) return { error: "Ім'я не може бути порожнім." };
  await prisma.user.update({ where: { id: user.id }, data: { name, bio: optStr(fd, "bio") } });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("password") ?? "");
  const full = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (!(await verifyPassword(current, full.passwordHash))) return { error: "Поточний пароль невірний." };
  if (next.length < 8) return { error: "Новий пароль має містити щонайменше 8 символів." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return { ok: true };
}

/* ---------- Dishes (власник = поточний користувач) ---------- */

export async function createDish(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = str(fd, "name");
  const category = str(fd, "category") as DishCategory;
  if (!name) return { error: "Вкажіть назву страви." };
  if (!Object.values(DishCategory).includes(category)) return { error: "Невідома категорія." };
  try {
    await prisma.dish.create({
      data: { name, category, description: optStr(fd, "description"), ownerId: user.id },
    });
  } catch (e) {
    return uniqueError(e, "Страва з такою назвою вже існує.");
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteDish(id: number) {
  const user = await requireUser();
  await prisma.dish.delete({ where: { id, ownerId: user.id } });
  revalidatePath("/", "layout");
  redirect("/account");
}

/* ---------- Ingredients (спільний довідник) ---------- */

export async function createIngredient(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser();
  const name = str(fd, "name");
  const unit = str(fd, "unit") || "г";
  if (!name) return { error: "Вкажіть назву інгредієнта." };
  try {
    await prisma.ingredient.create({ data: { name, unit } });
  } catch (e) {
    return uniqueError(e, "Такий інгредієнт уже існує.");
  }
  revalidatePath("/ingredients");
  return { ok: true };
}

export async function deleteIngredient(id: number) {
  await requireUser();
  const used = await prisma.recipeIngredient.count({ where: { ingredientId: id } });
  if (used > 0) throw new Error("Інгредієнт використовується в рецептах.");
  await prisma.ingredient.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/ingredients");
}

/* ---------- Recipes (автор = поточний користувач) ---------- */

function parseRecipe(fd: FormData) {
  const title = str(fd, "title");
  const instructions = str(fd, "instructions");
  const dishId = int(fd, "dishId");
  const prepMinutes = int(fd, "prepMinutes");
  const servings = int(fd, "servings");
  const difficulty = str(fd, "difficulty") as Difficulty;

  if (!title) return { error: "Вкажіть назву рецепта." } as const;
  if (!instructions) return { error: "Додайте інструкції приготування." } as const;
  if (!dishId) return { error: "Оберіть страву." } as const;
  if (!(prepMinutes > 0) || !(servings > 0)) return { error: "Час і кількість порцій мають бути > 0." } as const;
  if (!Object.values(Difficulty).includes(difficulty)) return { error: "Невідома складність." } as const;

  const ids = fd.getAll("ingredientId").map((v) => Number(v));
  const qtys = fd.getAll("quantity").map((v) => Number(String(v).replace(",", ".")));
  const notes = fd.getAll("note").map((v) => String(v).trim() || null);

  const seen = new Set<number>();
  const ingredients: { ingredientId: number; quantity: number; note: string | null }[] = [];
  for (let i = 0; i < ids.length; i++) {
    if (!ids[i]) continue;
    if (seen.has(ids[i])) return { error: "Інгредієнт не може повторюватися в рецепті." } as const;
    if (!(qtys[i] > 0)) return { error: "Кількість кожного інгредієнта має бути > 0." } as const;
    seen.add(ids[i]);
    ingredients.push({ ingredientId: ids[i], quantity: qtys[i], note: notes[i] ?? null });
  }
  if (ingredients.length === 0) return { error: "Додайте хоча б один інгредієнт." } as const;

  return {
    data: { title, description: optStr(fd, "description"), instructions, dishId, prepMinutes, servings, difficulty },
    ingredients,
  } as const;
}

export async function saveRecipe(recipeId: number | null, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = parseRecipe(fd);
  if ("error" in parsed) return { error: parsed.error };

  let id = recipeId;
  if (id === null) {
    const created = await prisma.recipe.create({
      data: { ...parsed.data, authorId: user.id, ingredients: { create: parsed.ingredients } },
    });
    id = created.id;
  } else {
    const owned = await prisma.recipe.count({ where: { id, authorId: user.id } });
    if (!owned) return { error: "Редагувати можна лише власні рецепти." };
    await prisma.$transaction([
      prisma.recipeIngredient.deleteMany({ where: { recipeId: id } }),
      prisma.recipe.update({
        where: { id },
        data: { ...parsed.data, ingredients: { create: parsed.ingredients } },
      }),
    ]);
  }

  revalidatePath("/", "layout");
  redirect(`/recipes/${id}`);
}

export async function deleteRecipe(id: number) {
  const user = await requireUser();
  await prisma.recipe.delete({ where: { id, authorId: user.id } });
  revalidatePath("/", "layout");
  redirect("/account");
}
