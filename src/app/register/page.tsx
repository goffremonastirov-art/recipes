import Link from "next/link";
import { redirect } from "next/navigation";
import { register } from "@/app/actions";
import { ActionForm } from "@/components/ActionForm";
import { getCurrentUser } from "@/lib/auth";

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/account");
  return (
    <div className="card mx-auto max-w-sm">
      <h1 className="mb-4 text-xl font-bold">Реєстрація</h1>
      <ActionForm action={register} submitLabel="Створити акаунт" resetOnSuccess={false} className="space-y-3">
        <div>
          <label className="label" htmlFor="name">Ім&apos;я</label>
          <input id="name" name="name" autoComplete="name" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="password">Пароль (мін. 8 символів)</label>
          <input id="password" name="password" type="password" minLength={8} autoComplete="new-password" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="password2">Повторіть пароль</label>
          <input id="password2" name="password2" type="password" minLength={8} autoComplete="new-password" className="input" required />
        </div>
      </ActionForm>
      <p className="mt-4 text-sm text-stone-600">
        Вже є акаунт?{" "}
        <Link href="/login" className="font-medium text-amber-700 hover:underline">Увійти</Link>
      </p>
    </div>
  );
}
