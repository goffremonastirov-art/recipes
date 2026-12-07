import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/account");
  return (
    <div className="card mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-bold">Вхід</h1>
      <ActionForm action={login} submitLabel="Увійти" resetOnSuccess={false} className="space-y-3">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Пароль</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className="input" required />
        </div>
      </ActionForm>
      <p className="mt-4 text-sm text-stone-600">
        Немає акаунта?{" "}
        <Link href="/register" className="font-medium text-amber-700 hover:underline">Зареєструватися</Link>
      </p>
    </div>
  );
}
