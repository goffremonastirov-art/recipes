import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions";

export async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="ml-auto flex gap-2">
        <Link href="/login" className="btn-ghost">Увійти</Link>
        <Link href="/register" className="btn">Реєстрація</Link>
      </div>
    );
  }
  return (
    <div className="ml-auto flex items-center gap-2">
      <Link href="/recipes/new" className="btn">+ Рецепт</Link>
      <Link href="/account" className="btn-ghost">👤 {user.name}</Link>
      <form action={logout}>
        <button className="btn-ghost">Вийти</button>
      </form>
    </div>
  );
}
