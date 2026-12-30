<div align="center">

<img src="public/icon.svg" width="84" alt="Логотип City Center">

# City Center

**Сайт агентства недвижимости в Бишкеке**
Каталог с фильтрами · страницы объектов · избранное · ипотечный калькулятор · заявки · панель администратора

![Next.js](https://img.shields.io/badge/Next.js-15-131416?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-131416?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-131416?logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-131416?logo=tailwindcss&logoColor=38BDF8)
![Prisma](https://img.shields.io/badge/Prisma-6-131416?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-база-131416?logo=sqlite&logoColor=white)

<img src="docs/screenshots/home.jpg" alt="Главная страница" width="100%">

</div>

> Все объявления, отзывы, риелторы, показатели и контакты на сайте — **демонстрационные**. На сайте они помечены. Ниже описано, где их заменить.

## Возможности

| | |
|---|---|
| 🏠 **Каталог** | 14 демо-объектов в 5 категориях: квартиры, дома, новостройки, коммерческая недвижимость, участки |
| 🔎 **Фильтры и поиск** | цена, район, тип, комнаты, площадь, сортировка по цене, поиск по тексту |
| 💵 **Две валюты** | цены в долларах и сомах, переключатель в шапке |
| ❤️ **Избранное** | сохраняется в браузере, без регистрации |
| 🧮 **Ипотечный калькулятор** | аннуитетный платёж, переплата, итоговая сумма |
| 📝 **Формы заявок** | просмотр объекта, «Продать», «Подобрать», контакты; проверка полей и защита от спама |
| 🔐 **Панель администратора** | объекты (с загрузкой фото) и заявки; защищённый вход |
| 📱 **Адаптивность** | от телефона до широкого экрана; кнопка WhatsApp |
| 🌐 **SEO** | метатеги, Open Graph, sitemap, robots, микроразметка schema.org, понятные адреса |

## Скриншоты

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/catalog.jpg" alt="Каталог с фильтрами"><p align="center"><sub>Каталог с фильтрами</sub></p></td>
    <td width="50%"><img src="docs/screenshots/property.jpg" alt="Страница объекта"><p align="center"><sub>Страница объекта</sub></p></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/mortgage.jpg" alt="Ипотечный калькулятор"><p align="center"><sub>Ипотечный калькулятор</sub></p></td>
    <td width="50%">
      <table><tr>
        <td><img src="docs/screenshots/mobile-home.jpg" alt="Главная на телефоне"></td>
        <td><img src="docs/screenshots/mobile-catalog.jpg" alt="Каталог на телефоне"></td>
      </tr></table>
      <p align="center"><sub>Мобильная версия</sub></p>
    </td>
  </tr>
</table>

**Стек:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, Prisma 6, SQLite.

---

## Быстрый старт

Нужен Node.js 20 или новее (проверено на 22.12).

```bash
npm install
cp .env.example .env    # заполните значения, см. ниже
npm run setup           # создаёт базу prisma/dev.db и наполняет её демо-данными
npm run dev             # http://localhost:3000
```

Production-режим:

```bash
npm run build
npm start               # http://localhost:3000
```

### Переменные окружения (`.env`)

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | Путь к базе SQLite, по умолчанию `file:./dev.db` (относительно папки `prisma`) |
| `AUTH_SECRET` | Секрет для подписи сессий администратора, не короче 32 символов. Сгенерировать: `openssl rand -base64 48` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Учётная запись администратора. Создаётся или обновляется командой `npm run db:seed` |
| `NEXT_PUBLIC_SITE_URL` | Адрес сайта для sitemap, canonical-ссылок и Open Graph |
| `NEXT_PUBLIC_USD_KGS_RATE` | Запасной курс доллара: нужен, только если Нацбанк недоступен. Обычно курс берётся с nbkr.kg раз в час |

После изменения `NEXT_PUBLIC_*` переменных пересоберите проект (`npm run build`).

---

## Панель администратора

Адрес: `/admin` (ссылка «Вход для сотрудников» есть в подвале сайта).

Возможности:
- добавление, редактирование и удаление объектов, включая загрузку фото (JPG/PNG/WEBP до 8 МБ);
- статусы объекта: «Опубликован», «Скрыт», «Продан»;
- отметки «Популярный» (попадает на главную) и «Демо»;
- просмотр заявок со всех форм сайта, смена статуса и удаление.

Защита:
- пароль хранится как хэш bcrypt;
- сессия — подписанный JWT в cookie `httpOnly`, `SameSite=Strict`, `Secure` в production, срок 8 часов;
- все страницы `/admin/*` закрыты middleware, а каждое серверное действие дополнительно проверяет сессию;
- ограничение попыток входа: 5 за 15 минут на e-mail и 10 на IP-адрес.

Сменить пароль: измените `ADMIN_PASSWORD` в `.env` и выполните `npm run db:seed`.
**Внимание:** `db:seed` также пересоздаёт демо-объекты и удаляет заявки. Если в базе уже есть реальные данные, обновите пароль отдельно:

```bash
npx tsx -e 'import {PrismaClient} from "@prisma/client";import b from "bcryptjs";new PrismaClient().admin.update({where:{email:"ВАШ_EMAIL"},data:{passwordHash:b.hashSync("НОВЫЙ_ПАРОЛЬ",12)}}).then(()=>console.log("ok"))'
```

---

## Что и где заменить перед запуском

| Что | Где |
|---|---|
| Телефон, WhatsApp, Instagram, e-mail, адрес, координаты офиса, график | `src/lib/site.ts` (объект `SITE`) |
| Список районов | `src/lib/site.ts` (`DISTRICTS`) |
| Услуги, преимущества, отзывы, FAQ | `src/lib/content.ts` |
| Риелторы | `prisma/seed.ts` (массив `agents`) или напрямую в базе |
| Объекты | Панель администратора `/admin`. Демо-объекты можно удалить там же |
| Фото главного экрана и разделов | `src/lib/images.ts` |
| Цвета и шрифты | `tailwind.config.ts`, `src/app/layout.tsx` |
| Политика конфиденциальности | `src/app/(site)/politika/page.tsx`. Перед запуском согласуйте текст с юристом |

Чтобы убрать демо-пометки, снимите флажок «Демонстрационное объявление» у объектов в админке и удалите подписи «демонстрационные…» в `src/app/(site)/page.tsx` и `src/components/ContactSection.tsx`.

Демо-фотографии загружаются с Unsplash (бесплатная лицензия Unsplash). Для реальных объявлений используйте собственные фото.

---

## Структура

```
prisma/
  schema.prisma          модели: Property, Agent, Lead, Admin
  seed.ts                демо-данные и администратор
src/
  app/
    (site)/              публичные страницы
      page.tsx           главная
      katalog/           каталог (+ /katalog/kvartiry, /doma, /novostroyki, /kommercheskaya, /uchastki)
      obekty/[slug]/     страница объекта
      izbrannoe/         избранное (хранится в localStorage)
      ipoteka/ prodat/ podbor/ kontakty/ politika/
    admin/               панель администратора и серверные действия
    api/leads            приём заявок с форм (валидация zod, антиспам, лимит)
    api/properties       данные для страницы «Избранное»
    api/uploads/[name]   отдача загруженных фото
    sitemap.ts robots.ts
  components/            UI-компоненты
  lib/                   настройки, работа с БД, валидация, авторизация
  middleware.ts          защита /admin
uploads/                 фото, загруженные через админку (создаётся автоматически)
```

### Человекопонятные адреса

- `/katalog/kvartiry`, `/katalog/novostroyki`, …: категории
- `/katalog?rayon=Асанбай&komnaty=2&cenaDo=100000&sort=price_asc`: фильтры
- `/obekty/3-komnatnaya-kvartira-zolotoy-kvadrat-kievskaya`: объект (адрес формируется из названия транслитом)

### SEO

Метатеги и Open Graph на каждой странице, canonical-ссылки, `sitemap.xml`, `robots.txt`, микроразметка schema.org (`RealEstateAgent`, `RealEstateListing`, `FAQPage`). Изображения оптимизируются через `next/image` (AVIF/WebP, адаптивные размеры).

---

## Полезные команды

```bash
npm run dev        # разработка
npm run build      # сборка
npm start          # запуск собранного сайта
npm run db:push    # применить изменения schema.prisma к базе
npm run db:seed    # пересоздать демо-данные (удаляет объекты и заявки!)
npm run db:reset   # полностью очистить базу и наполнить заново
npx prisma studio  # визуальный просмотр базы
```

## Развёртывание

SQLite подходит для одного сервера (VPS). Для запуска:
1. Скопируйте проект на сервер, установите зависимости, заполните `.env` (новый `AUTH_SECRET`, надёжный пароль, `NEXT_PUBLIC_SITE_URL` с вашим доменом).
2. `npm run setup && npm run build`.
3. Запустите `npm start` под менеджером процессов (pm2, systemd) за nginx с HTTPS.
4. Регулярно делайте резервные копии `prisma/dev.db` и папки `uploads/`.

На serverless-платформах (например, Vercel) файловая система не сохраняется между запросами. Там замените SQLite на PostgreSQL (`provider = "postgresql"` в `schema.prisma`), а фото храните в облачном хранилище.
