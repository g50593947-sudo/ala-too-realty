<div align="center">

<img src="public/icon.svg" width="84" alt="Логотип City Center">

# City Center

**Сайт агентства недвижимости в Бишкеке**<br>
Продажа и аренда · 8 языков · голосовой поиск · живой курс валют · ипотечный калькулятор · панель администратора

### [Открыть сайт → alatoorealty.freeddns.org](https://alatoorealty.freeddns.org)

![Next.js](https://img.shields.io/badge/Next.js-15-131416?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-131416?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-131416?logo=typescript&logoColor=3178C6)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-131416?logo=tailwindcss&logoColor=38BDF8)
![Prisma](https://img.shields.io/badge/Prisma-6-131416?logo=prisma&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-база-131416?logo=sqlite&logoColor=white)

<img src="docs/screenshots/main-page.jpg" alt="Главная страница" width="100%">

</div>

> Объявления, телефоны, адрес и график работы на сайте **настоящие**. Отзывы, риелторы, показатели и e-mail пока **демонстрационные**. Ниже описано, где их заменить.

## Возможности

| | |
|---|---|
| 🏔 **Живой Бишкек** | анимированный город с горами: день и ночь по местному времени, настоящая погода (снег, дождь, туман, гроза) |
| 🏠 **Каталог** | продажа и аренда квартир и домов, посуточная аренда, новостройки, коммерческая недвижимость, участки |
| 🔎 **Фильтры** | цена в долларах или сомах, район, комнаты, площадь, этаж, ремонт, мебель, серия дома, класс жилья |
| 🎙 **Голосовой поиск** | можно сказать, что ищете, вместо того чтобы печатать |
| ✨ **ИИ-поиск** | посетитель пишет своими словами, что ищет, а Claude подбирает объекты из базы и объясняет выбор |
| 🗺 **Карта** | генплан Бишкека до 2050 года и кадастр: зона, код ЕНИ, границы и площадь участка в одно нажатие |
| 🌍 **8 языков** | русский, кыргызский, английский, турецкий, китайский, немецкий, французский, арабский (справа налево) |
| 🌦 **Время и погода** | расчёт для центра города от MET Norway (CC BY 4.0), запасной источник — аэропорт «Манас» |
| 💱 **Курс валют** | официальный курс Нацбанка КР, конвертер на 7 валют и цена квартиры в валюте клиента |
| 🧮 **Ипотечный калькулятор** | ежемесячный платёж, переплата, итоговая сумма |
| ❤️ **Избранное** | сохраняется в браузере, без регистрации |
| 📞 **Связь в одно нажатие** | звонок и WhatsApp прямо с карточки объекта, адрес в 2ГИС |
| 📝 **Формы заявок** | просмотр объекта, «Продать», «Подобрать», контакты; проверка полей и защита от спама |
| 🔐 **Панель администратора** | объекты с загрузкой фото и заявки; защищённый вход |
| 📱 **Адаптивность** | от телефона до широкого экрана; учитывает настройку «меньше движения» |
| 🌐 **SEO** | метатеги, Open Graph, sitemap, robots, микроразметка schema.org, понятные адреса |

## Скриншоты

<div align="center">

**Каталог с фильтрами и страница объекта**

<img src="docs/screenshots/catalog-filters.jpg" alt="Каталог с фильтрами" width="49%"> <img src="docs/screenshots/property-page.jpg" alt="Страница объекта" width="49%">

**Генплан Бишкека и кадастр**

<img src="docs/screenshots/map-genplan.jpg" alt="Генплан Бишкека" width="49%"> <img src="docs/screenshots/map-genplan-cadastre.jpg" alt="Генплан вместе с кадастром" width="49%">

**Курс валют с конвертером и ипотечный калькулятор**

<img src="docs/screenshots/exchange-rates.jpg" alt="Курс валют и конвертер" width="49%"> <img src="docs/screenshots/mortgage-calculator.jpg" alt="Ипотечный калькулятор" width="49%">

**Сайт на английском и на телефоне**

<img src="docs/screenshots/main-page-en.jpg" alt="Сайт на английском" width="49%"> <img src="docs/screenshots/phone-main.jpg" alt="Главная на телефоне" width="23%"> <img src="docs/screenshots/phone-catalog.jpg" alt="Каталог на телефоне" width="23%">

</div>

**Стек:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 3, Prisma 6, SQLite, Docker, Traefik.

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
| `ANTHROPIC_API_KEY` | Ключ Claude Console для ИИ-поиска. Без него кнопка ИИ-поиска не показывается. На сервер ключ записывает `./ai-key.sh` |
| `AI_MODEL`, `AI_DAILY_LIMIT` | Необязательно: модель (по умолчанию `claude-haiku-5-5`) и сколько ИИ-запросов в сутки разрешено всему сайту (500) |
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
| Переводы | `i18n/*.txt`, после правки выполните `npm run i18n` |
| Цвета и шрифты | `tailwind.config.ts`, `src/app/layout.tsx` |
| Политика конфиденциальности | `src/app/(site)/politika/page.tsx`. Перед запуском согласуйте текст с юристом |

Чтобы убрать демо-пометки, снимите флажок «Демонстрационное объявление» у объектов в админке и удалите подписи «демонстрационные…» в `src/components/HomeView.tsx`.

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
      katalog/           каталог (+ /katalog/kvartiry, /doma, /arenda-kvartir, /arenda-domov, /posutochno, /novostroyki …)
      obekty/[slug]/     страница объекта
      izbrannoe/         избранное (хранится в localStorage)
      ipoteka/ prodat/ podbor/ kontakty/ politika/
    admin/               панель администратора и серверные действия
    api/leads            приём заявок с форм (валидация zod, антиспам, лимит)
    api/properties       данные для страницы «Избранное»
    api/uploads/[name]   отдача загруженных фото
    sitemap.ts robots.ts
  components/            UI-компоненты (bishkek/ — анимированный город)
  i18n/                  готовые словари, собираются из папки i18n/ в корне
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
npm run i18n       # пересобрать переводы из i18n/*.txt
npm run db:push    # применить изменения schema.prisma к базе
npm run db:seed    # пересоздать демо-данные (удаляет объекты и заявки!)
npm run db:reset   # полностью очистить базу и наполнить заново
npx prisma studio  # визуальный просмотр базы
```

## Развёртывание

Сайт работает на одном сервере в Docker: `docker-compose.yml` поднимает приложение и Traefik, который сам получает HTTPS-сертификат.

1. Скопируйте проект на сервер и заполните `.env` (новый `AUTH_SECRET`, надёжный пароль, `SITE_DOMAIN` с вашим доменом).
2. Выполните `docker compose up -d --build`.
3. Дальше обновляйте сайт командой `./deploy.sh`: она отправляет на сервер последний коммит. Адрес сервера и ключ указаны в начале файла.
4. Регулярно делайте резервные копии томов `data` (база) и `uploads` (фото).

На serverless-платформах (например, Vercel) файловая система не сохраняется между запросами. Там замените SQLite на PostgreSQL (`provider = "postgresql"` в `schema.prisma`), а фото храните в облачном хранилище.
