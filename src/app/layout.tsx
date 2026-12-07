import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { UserMenu } from "@/components/UserMenu";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  title: "Каталог рецептів",
  description: "Рецепти, страви та інгредієнти з особистим кабінетом",
};

const nav = [
  { href: "/", label: "Рецепти" },
  { href: "/dishes", label: "Страви" },
  { href: "/ingredients", label: "Інгредієнти" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uk" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
            <Link href="/" className="text-lg font-bold text-amber-700">
              🍲 Каталог рецептів
            </Link>
            <nav className="flex flex-wrap gap-4 text-sm font-medium text-stone-600">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="hover:text-amber-700">
                  {n.label}
                </Link>
              ))}
            </nav>
            <Suspense fallback={<div className="ml-auto h-9 w-48 animate-pulse rounded-lg bg-stone-100" />}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
