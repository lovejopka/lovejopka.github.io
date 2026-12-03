# Сайт Its Your STALKER PvE

Статический многостраничный сайт: чистый HTML, CSS и немного JavaScript. Без сборщиков
и зависимостей — заливается на любой бесплатный хостинг как есть.

## Состав

```
site/
├── index.html          главная
├── join.html           как подключиться + таблица типичных ошибок
├── mods.html           моды сервера по категориям
├── systems.html        механики: аномалии, выбросы, радиация, навыки, экономика
├── rules.html          правила
├── faq.html            вопросы и ответы
├── 404.html            страница ошибки
├── robots.txt
├── sitemap.xml
└── assets/
    ├── css/style.css   вся вёрстка и тёмная тема
    └── js/main.js      меню, копирование IP, заглушки ссылок
```

## Что заменить перед публикацией

1. **Адрес сервера.** В `index.html` и `join.html` найдите:

   ```html
   <code id="server-ip">УКАЖИТЕ_IP:2302</code>
   ```

   замените `УКАЖИТЕ_IP:2302` на реальный адрес.

2. **Ссылка на Discord.** В подвале всех страниц:

   ```html
   <a href="#" data-placeholder="discord">Discord</a>
   ```

   заменить `href="#"` на ссылку-приглашение и убрать `data-placeholder`.

3. **Домен в SEO-файлах.** В `robots.txt` и `sitemap.xml` стоит `https://example.com` —
   поменять на свой адрес (для GitHub Pages это `https://<логин>.github.io/<репозиторий>/`).

4. **Мета-описания.** В `<meta name="description">` на каждой странице — можно оставить
   или уточнить под себя.

## Публикация на GitHub Pages

1. Создать репозиторий, `lovejopka.github.io`.
2. Загрузить туда **содержимое** папки `site` (чтобы `index.html` лежал в корне репозитория).
3. В репозитории: `Settings` → `Pages` → `Source: Deploy from a branch` →
   ветка `main`, папка `/ (root)` → `Save`.
4. Через минуту сайт откроется по адресу `https://lovejopka.github.io/`.

Команды для загрузки:

```bash
cd site
git init
git add .
git commit -m "Сайт сервера"
git branch -M main
git remote add origin https://github.com/lovejopka/lovejopka.github.io.git
git push -u origin main
```

## Публикация на Netlify

1. Зайти на netlify.com → `Add new site` → `Deploy manually`.
2. Перетащить папку `site` в окно загрузки.
3. Получить адрес вида `https://random-name.netlify.app`, при желании переименовать.

Обновление: снова перетащить папку — Netlify заменит файлы.

## Проверка локально

Открыть `index.html` двойным щелчком — сайт работает без сервера.

Для проверки относительных путей удобнее локальный сервер:

```bash
cd site
python -m http.server 8000
```

Затем открыть `http://localhost:8000`.

## Особенности вёрстки

- Адаптив: три колонки → две → одна, мобильное меню-бургер.
- Тёмная тема в стиле Зоны: фон `#0b0d0a`, акцент `#d9a441` (янтарный).
- Нет внешних шрифтов и картинок — грузится мгновенно, ничего не отвалится.
- Кнопка «Копировать» у адреса сервера работает без сервера, через `navigator.clipboard`.
- Печать: шапка, подвал и кнопки скрываются (`@media print`).
