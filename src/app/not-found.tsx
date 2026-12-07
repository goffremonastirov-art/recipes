import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card text-center">
      <h1 className="text-xl font-semibold">Не знайдено</h1>
      <p className="mt-2 text-stone-600">Такого запису не існує або його видалено.</p>
      <Link href="/" className="btn mt-4">На головну</Link>
    </div>
  );
}
