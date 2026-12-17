# PREMIUM DIGITAL PORTFOLIO 2026

Новый персональный сайт Дмитрия Козлова: логистика, аналитика, автоматизация и разработка цифровых решений.

Старый репозиторий `salary-increase-portfolio` использован только как источник подтверждённых материалов и не изменялся.

## Технологии

- React + TypeScript + Vite
- GSAP / ScrollTrigger и Three.js предусмотрены архитектурой
- адаптивный White Liquid Glass
- `introduction.mp4` без изменения видеоряда; трёхмерная лестница реагирует на прокрутку и отрисовывается в SVG
- редактируемые данные в `src/content/`

## Локальный запуск

```sh
npm ci
npm run dev
```

Проверка и production-сборка:

```sh
npm run check
npm run build
```

## Структура

- `src/sections/` — разделы сайта.
- `src/components/` — общие компоненты.
- `src/content/` — карьера, навыки, проекты и подтверждённые результаты.
- `src/styles/` — визуальная система и адаптивность.
- `public/videos/` — `introduction.mp4` используется на первом экране; оригинал `professional-growth.mp4` сохранён в проекте, но больше не загружается на странице.
- `public/source-materials/` — оригинальные материалы проектов.
- `ASSET_INVENTORY.md` — каталог ресурсов и ссылок.
- `CONTENT_AUDIT.md` — аудит подтверждённого контента.
- `TODO.md` — дальнейший план.
- `design-qa.md` — результаты проверки интерфейса.

## GitHub Pages

Сейчас Pages в репозитории настроен на публикацию из корня ветки `main`. Поэтому готовый сайт также хранится в `docs/`, а корневой адрес автоматически открывает эту сборку. При изменении сайта выполните:

```sh
npm run build:pages-legacy
git add docs
git commit -m "Update GitHub Pages build"
git push origin main
```

При ручном запуске workflow `.github/workflows/deploy-pages.yml` публикует production-сборку и включает `docs/` как резервный путь. Это сохраняет работоспособность при обоих режимах Pages во время обновления CDN.

## Интеграции

Форма работодателей не имитирует отправку: до настройки защищённого обработчика посетителю предлагаются email и Telegram. Инструкция по Google Apps Script и Cloudflare Turnstile находится в `integrations/README.md`.

Google Analytics 4 активируется только после добавления Measurement ID и согласия посетителя. Секретные ключи не хранятся во frontend.

## Оформление стекла

Световой кант панелей адаптирован из [liquid-glass-react Макса Ровенски](https://github.com/rdev/liquid-glass-react/blob/ac48eab18d1f7f444ae30002d240cae29c863a21/src/index.tsx).
Градиент виден только по краю благодаря составной CSS-маске. У эффекта есть обычная граница для браузеров без поддержки масок. Условия MIT включены в `public/licenses/liquid-glass-react.txt`.
Лестница карьеры построена ортографической проекцией трёхмерных ступеней. Положение прокрутки задаёт угол обзора и подсветку текущей ступени.
