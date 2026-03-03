# Сервис тарифов WB и синхронизация с Google Таблицами

Проект выполнен на основе шаблона [btlz-wb-test](https://github.com/lucard17/btlz-wb-test).

Сервис выполняет две задачи:

1. **Регулярное получение тарифов коробов WB** по API и сохранение в PostgreSQL (на каждый день; данные за один день обновляются при каждом запросе).
2. **Регулярное обновление данных** в указанных Google-таблицах (лист `stocks_coefs`), с сортировкой по возрастанию коэффициента.

Запуск одной командой: **`docker compose up`**.

---

## Требования

- Docker и Docker Compose
- (Опционально) Для локальной разработки: Node.js 18+, npm

---

## Быстрый старт

1. Клонируйте репозиторий и перейдите в каталог проекта.

2. Создайте файл `.env` на основе примера (в репозитории только заготовки без чувствительных данных):

   ```bash
   cp example.env .env
   ```

3. Заполните в `.env`:
   - **WB_TOKEN** — токен WB API (выдаётся после подтверждения задания на hh.ru).
   - **GOOGLE_SHEETS_IDS** — идентификаторы Google-таблиц через запятую (например: `abc123,def456`).
   - **GOOGLE_SERVICE_ACCOUNT_JSON** — JSON сервисного аккаунта Google (одна строка) **или** путь к файлу ключа в переменной **GOOGLE_APPLICATION_CREDENTIALS**.

   Для тестового задания в БД заданы: пользователь `postgres`, пароль `postgres`, база `postgres` (в `compose.yaml` и `example.env`).

4. Запустите приложение:

   ```bash
   docker compose up
   ```

   Будет выполнено: сборка образа приложения, запуск PostgreSQL, применение миграций, старт приложения. Дополнительные команды не требуются.

---

## Проверка работы

- **Логи в консоли**: при старте — сообщения о выполнении миграций, первом сборе тарифов и синхронизации с Google. Далее по расписанию (ежечасно — тарифы, каждые 15 минут — выгрузка в таблицы).
- **База данных**:  
  `docker compose exec postgres psql -U postgres -d postgres -c "SELECT date, jsonb_array_length(data) AS cnt, updated_at FROM wb_box_tariffs ORDER BY date DESC LIMIT 5;"`
- **Google-таблицы**: в каждой таблице из `GOOGLE_SHEETS_IDS` на листе **stocks_coefs** появляются/обновляются данные тарифов, отсортированные по возрастанию коэффициента.

**Рекомендуемая финальная проверка (как в шаблоне):**

```bash
docker compose down --rmi local --volumes
docker compose up --build
```

**Скрипт теста (Windows):** запустите Docker Desktop, затем в PowerShell:

```powershell
.\test.ps1
```

Скрипт проверит Docker, соберёт образы, поднимет контейнеры и выведет логи и проверку таблицы `wb_box_tariffs`. Если установлен только `docker-compose` (без плагина `docker compose`), скрипт использует его автоматически.

---

## Структура проекта (по шаблону btlz-wb-test)

- **compose.yaml** — сервисы `postgres` и `app`; переменные из `example.env` / `.env`.
- **Dockerfile** — сборка по шаблону (deps-prod → build → prod).
- **example.env** — заготовка конфигурации без секретов.
- **migrations/** — миграции Knex (таблица `wb_box_tariffs`).
- **src/** — код приложения:
  - **config/env/env.ts** — конфигурация (env).
  - **config/knex/knexfile.ts** — настройка Knex.
  - **config.ts** — реэкспорт конфигурации.
  - **db/** — подключение к БД (Knex/pg).
  - **services/** — wbTariffs, tariffsRepository, googleSheets.
  - **jobs/scheduler.ts** — cron: сбор тарифов и выгрузка в Google.
  - **utils/knex.ts** — CLI для миграций в разработке (`npm run knex:dev`).
  - **index.ts** — точка входа: миграции, первый сбор и синхронизация, планировщик.

---

## Переменные окружения

| Переменная | Описание |
|------------|----------|
| POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD | PostgreSQL (по умолчанию: 5432 / postgres / postgres / postgres). |
| DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | Подключение приложения к БД (в compose задаётся из postgres). |
| WB_TOKEN | Токен авторизации WB API. |
| WB_TARIFFS_BOX_URL | URL API тарифов коробов (по умолчанию задан в коде). |
| GOOGLE_SHEETS_IDS | Идентификаторы Google-таблиц через запятую. |
| GOOGLE_SERVICE_ACCOUNT_JSON | JSON сервисного аккаунта (строка). |
| GOOGLE_APPLICATION_CREDENTIALS | Альтернатива: путь к файлу ключа. |
| FETCH_CRON | Расписание сбора тарифов (по умолчанию: каждый час). |
| SHEETS_SYNC_CRON | Расписание выгрузки в Google (по умолчанию: каждые 15 минут). |

---

## Если Docker не запускается

Частые причины на Windows и что сделать:

1. **WSL 2** — Docker Desktop использует WSL 2. В PowerShell (от администратора):
   ```powershell
   wsl --update
   wsl --shutdown
   ```
   Затем снова запустите Docker Desktop.

2. **Зависшие процессы** — закройте Docker Desktop, затем в PowerShell (от администратора):
   ```powershell
   Stop-Process -Name "Docker Desktop" -Force -ErrorAction SilentlyContinue
   Stop-Process -Name "com.docker.backend" -Force -ErrorAction SilentlyContinue
   ```
   Подождите 10–20 секунд и запустите Docker Desktop снова.

3. **Сброс настроек** — в Docker Desktop: Settings → Troubleshoot → **Reset to factory defaults** (удалит образы и контейнеры).

4. **Виртуализация** — в BIOS/UEFI должна быть включена виртуализация (Intel VT-x / AMD-V). Проверка: `systeminfo` и строка «Требования к виртуализации».

**Если Docker так и не заработает** — можно запустить проект **без Docker** (см. ниже).

---

## Запуск без Docker (только PostgreSQL + Node)

Так можно проверить приложение, когда Docker не используется.

### Шаг 1: Установить PostgreSQL

**Windows (winget):**
```powershell
winget install PostgreSQL.PostgreSQL.16 --accept-package-agreements
```
После установки перезапустите терминал. Сервис PostgreSQL обычно запускается автоматически.

**Или** скачайте установщик с [postgresql.org/download/windows](https://www.postgresql.org/download/windows/) и при установке задайте пароль пользователя `postgres` (например, `postgres`).

### Шаг 2: Создать базу и пользователя (если нужно)

По умолчанию после установки есть пользователь `postgres`. Создайте базу:
```powershell
psql -U postgres -c "CREATE DATABASE postgres;" 2>$null
```
(Если база уже есть — команда выдаст ошибку, это нормально.)

### Шаг 3: Проект и .env

```powershell
cd c:\Users\bookf\OneDrive\Desktop\test111
copy example.env .env
```

В `.env` задайте:
- `DB_HOST=localhost`
- `DB_PORT=5432`
- `DB_USER=postgres`
- `DB_PASSWORD=postgres` (или пароль, заданный при установке)
- `DB_NAME=postgres`
- `WB_TOKEN=ваш_токен`

### Шаг 4: Запуск приложения

```powershell
npm install
npm run build
npm start
```

В консоли должны появиться сообщения о миграциях и первом сборе тарифов. Проверка БД:
```powershell
psql -U postgres -d postgres -c "SELECT date, jsonb_array_length(data) AS cnt FROM wb_box_tariffs;"
```

---

## Локальная разработка (без Docker)

1. Установите зависимости: `npm install`
2. Соберите проект: `npm run build`
3. Запустите PostgreSQL локально (пользователь/пароль/БД: postgres).
4. Создайте `.env` из `example.env`, укажите `DB_HOST=localhost` и остальное.
5. Миграции при старте: `npm start`. Либо вручную: `npm run knex:dev`.
6. Режим разработки: `npm run dev`.

---

## API и БД

- **Endpoint WB**: `GET https://common-api.wildberries.ru/api/v1/tariffs/box` (тарифы коробов). Ответ — массив объектов; в БД хранится как JSONB на дату (одна запись на день, обновляется при каждом ежечасном запросе).
- **БД**: таблица `wb_box_tariffs` (поля: `date`, `data`, `updated_at`). Типы описаны в TypeScript/JSDoc в коде.

Репозиторий содержит заготовки конфигурации (`example.env`) без чувствительных данных; секреты задаются в `.env` при запуске.
