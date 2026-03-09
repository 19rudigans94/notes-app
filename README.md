# Notes — приложение для заметок

Десктопное приложение для заметок на Tauri v2 + Next.js 15 с поддержкой Markdown и Supabase.

## Технологии

- **Desktop**: Tauri v2 (Rust) — оптимизировано для macOS (vibrancy, overlay title bar)
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **UI**: Lucide Icons, glassmorphism
- **Backend**: Supabase (Auth, PostgreSQL, Realtime)
- **State**: TanStack Query

## Установка

```bash
cd notes-app
npm install
```

## Настройка

1. Скопируйте `.env.local.example` в `.env.local` (или используйте существующий `.env.local`)
2. Укажите `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` из Supabase Dashboard

## Запуск

### Веб-режим (без Tauri)

```bash
npm run dev
```

### Tauri (десктоп)

**Требование**: Rust 1.88+ (обновите через `rustup update`)

```bash
# Установите Tauri CLI (если ещё не установлен)
cargo install tauri-cli

# Запуск в режиме разработки
npm run tauri dev
```

### Сборка

```bash
npm run build
npm run tauri build
```

## Структура проекта

```
notes-app/
├── src/
│   ├── app/           # Next.js App Router
│   ├── components/     # React компоненты
│   │   ├── auth/       # Авторизация
│   │   └── notes/      # Заметки, редактор
│   ├── lib/            # Supabase, утилиты
│   └── types/          # TypeScript типы
├── src-tauri/          # Rust backend
└── ...
```

## Функции

- Авторизация Email/Password через Supabase Auth
- Двухпанельный интерфейс (sidebar + редактор)
- Markdown-редактор с превью в реальном времени
- Realtime-синхронизация заметок
- RLS-политики для защиты данных пользователей
