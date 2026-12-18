import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Страница не найдена",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section className="not-found container-narrow">
      <div className="eyebrow">Ошибка 404</div>
      <h1 className="not-found__code">404</h1>
      <h2 className="not-found__title">Такой страницы нет</h2>
      <p className="not-found__text">
        Возможно, профиль был скрыт, ссылка устарела или в адресе есть опечатка. Найдите нужного автора через
        каталог или вернитесь на главную.
      </p>
      <form className="hero__search" action="/catalog" method="get" role="search">
        <label className="sr-only" htmlFor="not-found-q">Поиск по каталогу</label>
        <input id="not-found-q" name="q" type="search" placeholder="Имя, специализация, инструмент…" autoComplete="off" />
        <button type="submit" aria-label="Найти"><Search size={18} aria-hidden="true" /></button>
      </form>
      <div className="not-found__actions">
        <Link className="btn" href="/catalog">Открыть каталог <ArrowRight size={16} aria-hidden="true" /></Link>
        <Link className="btn btn--light" href="/">На главную</Link>
      </div>
    </section>
  );
}
