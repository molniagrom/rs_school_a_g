# Weather Dashboard — C4 и потоки данных

[English version](../en/ARCHITECTURE.md) · [Общая карта зависимостей](./DEPENDENCIES.md) · [Все диаграммы](../README.md)

Описание текущего кода на 2026-12-10. Это схема существующего приложения, а не план его изменения.

Диаграммы используют Mermaid: их можно читать в Markdown-просмотрщике с поддержкой Mermaid.
Контекст, контейнеры и компоненты показаны по модели C4 с помощью `flowchart`; динамические
взаимодействия — с помощью `sequenceDiagram`. C4-компонент здесь означает архитектурную
ответственность: он может включать несколько React-компонентов или функций.

## Как читать схемы

- **L1, контекст:** кто использует приложение и с какими внешними системами оно работает.
- **L2, контейнеры:** где выполняется код и где находятся данные. Контейнер C4 — единица исполнения, а не обязательно Docker.
- **L3, компоненты:** устройство браузерного приложения, модули, UI, хуки и адаптеры.
- **Динамические схемы:** последовательность действий во время поиска, сохранения, обновления и восстановления.

В структурных схемах стрелка подписывает вызов, зависимость или передачу данных; она не задаёт
порядок выполнения. Последовательность показана отдельно. Пунктир обозначает обратную передачу
результата, callback либо внедряемую зависимость — точный смысл указан на стрелке.

## L1 — контекст системы

```mermaid
flowchart LR
    user["Пользователь<br/>Ищет города, сохраняет и обновляет погоду"]
    app["Weather Dashboard<br/>Программная система<br/>Поиск, текущая погода, сохранённые города"]
    meteo["Open-Meteo<br/>Внешняя система<br/>Геокодирование и текущая погода"]
    user -->|"Действия через браузер"| app
    app -->|"HTTPS GET: название города или координаты"| meteo
    meteo -.->|"JSON: совпадения или погода"| app
```

Приложение обращается к Open-Meteo из браузера. Собственного бэкенда, серверной базы данных,
регистрации и API-ключей в проекте нет. Сохранённые города принадлежат конкретному браузерному
origin: это не серверный аккаунт и не синхронизация между устройствами.

## L2 — контейнеры и окружение исполнения

```mermaid
flowchart LR
    user["Пользователь"]
    subgraph system["Weather Dashboard — граница системы"]
        spa["Браузерное SPA<br/>React + TypeScript + CSS Modules<br/>Единственный контейнер приложения"]
    end
    subgraph platform["Окружение браузера"]
        storage[("localStorage<br/>JSON сохранённых городов<br/>weather-dashboard.locations.v1")]
    end
    geo["Open-Meteo Geocoding API<br/>geocoding-api.open-meteo.com/v1/search"]
    forecast["Open-Meteo Forecast API<br/>api.open-meteo.com/v1/forecast"]
    user -->|"Формы, выбор города, Save / Refresh / Remove"| spa
    spa -->|"Чтение при инициализации; запись после изменений"| storage
    spa -->|"HTTPS GET: name, count=100, language=en"| geo
    spa -->|"HTTPS GET: координаты, current, temperature_unit"| forecast
```

`localStorage` показан как хранилище платформы, а не отдельный серверный контейнер.
`app`, `weather-search`, `saved-locations` и `shared` — части одного SPA; они не развёртываются
по отдельности. Vite собирает статику в `dist/`; конкретный production-хостинг здесь не задан.

## L3 — композиция приложения и границы модулей

```mermaid
flowchart TB
    main["main.tsx<br/>createRoot + StrictMode + global.css"]
    app["App<br/>Композиция экрана<br/>pending: очередь SavedLocation[]"]
    header["DashboardHeader<br/>Заголовок и описание"]
    subgraph searchBoundary["ErrorBoundary: Search — отдельный экземпляр"]
        search["SearchSection<br/>Связывает UI поиска и useWeatherSearch"]
        searchDemo["ErrorDemo: search<br/>Тестовая ошибка рендера"]
    end
    subgraph savedBoundary["ErrorBoundary: Saved locations — отдельный экземпляр"]
        saved["SavedSection<br/>Применяет pending и внедряет loadSavedWeather"]
        savedDemo["ErrorDemo: saved locations<br/>Тестовая ошибка рендера"]
    end
    weather["modules/weather-search<br/>Публичный index.ts<br/>Поиск, результат, хук, fetchCurrentWeather"]
    locations["modules/saved-locations<br/>Публичный index.ts<br/>Список, хук состояния, SavedLocation"]
    mapping["createSavedLocation<br/>WeatherView success → SavedLocation"]
    shared["shared<br/>ErrorBoundary, useLocalStorage,<br/>toCelsius, formatTemperature"]
    main -->|"Монтирует"| app
    app -->|"Рендерит"| header
    app -->|"onSave"| search
    search -.->|"Готовая запись: добавить в pending"| app
    app -->|"pending + onProcessed"| saved
    saved -.->|"onProcessed: убрать применённый пакет"| app
    search -->|"Публичные UI и useWeatherSearch"| weather
    search -->|"Преобразовать результат при Save"| mapping
    mapping -->|"toCelsius"| shared
    saved -->|"useSavedLocations + SavedLocations"| locations
    saved -->|"loadSavedWeather вызывает fetchCurrentWeather"| weather
    saved -.->|"Внедряет WeatherLoader через props"| locations
    locations -->|"Хранилище и форматирование температуры"| shared
    app -->|"Два экземпляра ErrorBoundary"| shared
```

`SearchSection` и `SavedSection` находятся в `app`: именно этот слой связывает два модуля.
`createSavedLocation` использует их типы, но не переносит управление списком в модуль поиска.
`saved-locations` не импортирует `weather-search`: загрузчик передаётся ему как функция
`WeatherLoader`. Сейчас её реализация в `SavedSection` использует экспорт `fetchCurrentWeather`.

## L3 — внутреннее устройство weather-search

```mermaid
flowchart TB
    section["SearchSection — app"]
    subgraph module["modules/weather-search"]
        panel["SearchPanel<br/>Секция формы"]
        bar["SearchBar<br/>useState: query, units, validationError<br/>trim и проверка пустого ввода"]
        fields["SearchFormFields<br/>CityField, UnitsField, ValidationMessage"]
        hook["useWeatherSearch<br/>activeRequest, selectedLocation, view<br/>Два useEffect и AbortController"]
        result["WeatherResult<br/>idle / searching / matches / loading / success / error<br/>Retry и Save"]
        matches["LocationMatches<br/>Список городов с регионом и страной"]
        details["WeatherDetails<br/>Температура, единицы, описание кода погоды"]
        api["weatherApi.ts<br/>searchLocations + fetchCurrentWeather<br/>getJson: fetch, HTTP и проверка данных"]
        types["model/types.ts<br/>SearchRequest, LocationMatch,<br/>CurrentWeather, WeatherView, Units"]
    end
    geo["Geocoding API"]
    forecast["Forecast API"]
    section -->|"onSearch"| panel
    panel -->|"Передаёт callback"| bar
    bar -->|"value, onChange, error"| fields
    bar -.->|"submit: SearchRequest через SearchPanel и SearchSection"| hook
    section -->|"Использует хук и получает обработчики"| hook
    section -->|"view, onSelect, onRetry, onSave"| result
    hook -.->|"view возвращается в SearchSection"| section
    result -->|"locations + onSelect"| matches
    result -->|"location + weather + units"| details
    result -.->|"Выбор / Retry через callback SearchSection"| hook
    hook -->|"Запрос внутри эффекта + AbortSignal"| api
    api -->|"Поиск названия"| geo
    api -->|"Погода по координатам"| forecast
    hook -->|"Контракты состояния"| types
    api -->|"Контракты входа и результата"| types
```

Черновик формы остаётся в `SearchBar`. Хук получает снимок `{ query, units }` только при submit.
Изменение поля после отправки не запускает запрос и не меняет единицы уже отправленного поиска.
Первый эффект получает список городов; после выбора второй получает погоду. Время `fetchedAt`
фиксируется при получении погоды. `WeatherResult` не выполняет запросы и не сохраняет список.

## L3 — внутреннее устройство saved-locations и persistence

```mermaid
flowchart TB
    section["SavedSection — app<br/>pending → dispatch SAVE<br/>loadSavedWeather: fetch в metric"]
    subgraph module["modules/saved-locations"]
        model["useSavedLocations<br/>Владелец locations через useReducer<br/>useEffect сохраняет изменения"]
        reducer["savedLocationsReducer — чистая функция<br/>SAVE, REMOVE, FETCH_START,<br/>FETCH_SUCCESS, FETCH_ERROR"]
        decode["storage.ts<br/>decodeLocations → decodeLocation → decodeWeather<br/>Валидация, дедупликация, нормализация"]
        list["SavedLocations<br/>Список, пустое состояние, storageError"]
        card["SavedLocationCard — экземпляр на город<br/>Температура, fetchedAt, статус<br/>Refresh и Remove"]
        refresh["useSavedLocationRefresh — экземпляр на карточку<br/>request + useEffect + AbortController<br/>Проверка актуальности weather и units"]
    end
    storageHook["shared/useLocalStorage<br/>Ленивое чтение и decode<br/>save и ошибки read/write"]
    temp["shared/temperature<br/>formatTemperature: tempC → °C или °F"]
    db[("localStorage<br/>JSON")]
    api["weather-search / fetchCurrentWeather<br/>Вызов только через адаптер app"]
    section -->|"Использует состояние и dispatch"| model
    model -->|"useReducer"| reducer
    model -->|"key, fallback, decodeLocations"| storageHook
    storageHook -->|"Переданный decoder"| decode
    storageHook -->|"getItem / setItem"| db
    section -->|"locations, dispatch, storageError, loadWeather"| list
    list -->|"Одна запись и общие зависимости"| card
    card -->|"location, dispatch, loadWeather"| refresh
    card -->|"tempC и units"| temp
    card -.->|"Remove: dispatch REMOVE"| reducer
    refresh -.->|"dispatch FETCH_START / SUCCESS / ERROR"| reducer
    section -->|"Реализует WeatherLoader"| api
    refresh -.->|"Вызывает внедрённый loadWeather"| section
```

Стрелки `dispatch → reducer` показывают логический путь события: фактически React вызывает
редьюсер из `useReducer` внутри `useSavedLocations`. Карточки не импортируют сам редьюсер для вызова.

При восстановлении `decodeLocations` проверяет структуру, координаты и кэш, удаляет дубли по ID,
выставляет `success` при наличии погоды или `idle` без неё. Старые `loading` и ошибки не возобновляются.
При ошибке чтения начальный пустой fallback не записывается автоматически поверх старого значения.
Следующие изменения списка сохраняются через эффект. При ошибке записи список продолжает работать
в памяти, а UI показывает предупреждение.

## Динамика 1 — поиск и выбор города

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant F as SearchBar
    participant S as SearchSection
    participant H as useWeatherSearch
    participant A as weatherApi
    participant G as Geocoding API
    participant W as Forecast API
    participant R as WeatherResult
    U->>F: Ввести query и выбрать units
    Note over F: Пока меняется черновик, запросов нет
    U->>F: Submit
    F->>F: trim и проверка непустого города
    F->>S: onSearch({query, units})
    S->>H: handleSearch
    H->>H: selectedLocation=null, view=searching, activeRequest=request
    H->>A: useEffect → searchLocations(query, signal)
    A->>G: GET /v1/search
    G-->>A: JSON совпадений
    A-->>H: Проверенные LocationMatch[]
    H-->>S: view=matches
    S->>R: Показать список совпадений или пустой результат
    U->>R: Выбрать город
    R->>H: onSelect через SearchSection
    H->>H: view=loading, selectedLocation с units активного запроса
    H->>A: useEffect → fetchCurrentWeather(location, units, signal)
    A->>W: GET /v1/forecast
    W-->>A: JSON текущей погоды
    A-->>H: Проверенный CurrentWeather
    H-->>S: view=success, weather, units, fetchedAt
    S->>R: WeatherDetails + Save location
    Note over H,R: Ошибка запроса → view=error + Retry, отменённый ответ игнорируется
```

Retry повторяет выбранный погодный запрос, если город уже выбран, иначе повторяет геокодирование.
Cleanup эффекта вызывает `abort()`. Перед применением ответа проверяется `signal.aborted`.

## Динамика 2 — сохранение, замена и восстановление

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant S as SearchSection
    participant M as createSavedLocation
    participant A as App
    participant SS as SavedSection
    participant H as useSavedLocations
    participant R as savedLocationsReducer
    participant L as useLocalStorage
    participant B as localStorage
    U->>S: Save location для успешного результата
    S->>M: WeatherView со status=success
    M-->>S: SavedLocation: String(id), tempC, units, fetchedAt
    S->>A: onSave(location)
    A->>A: Добавить в pending
    A->>SS: Передать pending при рендере
    SS->>H: Эффект: dispatch SAVE для каждой записи
    H->>R: state + SAVE
    R-->>H: Добавить новый ID или заменить существующий
    SS->>A: onProcessed(пакет)
    A->>A: Удалить обработанные объекты из pending
    H->>L: Эффект после изменения locations: save(locations)
    L->>B: JSON.stringify + setItem
    Note over A,SS: Пока секция списка в fallback, pending остаётся в App
    Note over H,B: После перезагрузки / повторного монтирования
    H->>L: Инициализация хука
    L->>B: getItem
    B-->>L: JSON или отсутствие значения
    L->>L: JSON.parse + decodeLocations либо fallback при ошибке
    L-->>H: initialValue и readError
    H->>H: Инициализировать useReducer
```

Сохранение и восстановление в этой схеме — две разные фазы, а не один непрерывный запрос.
Очередь `pending` существует в памяти `App`: она переживает сбой дочерней секции, но не перезагрузку
страницы. Сохранённый список восстанавливается из localStorage; несохранённый черновик поиска — нет.

## Динамика 3 — независимый Refresh карточки

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant C as SavedLocationCard
    participant H as useSavedLocationRefresh
    participant R as useReducer в useSavedLocations
    participant L as loadSavedWeather в SavedSection
    participant A as fetchCurrentWeather
    participant W as Forecast API
    U->>C: Refresh
    C->>H: refresh()
    H->>R: FETCH_START(id)
    H->>H: setRequest: снимок записи
    H->>L: useEffect → loadWeather(request, signal)
    L->>A: fetchCurrentWeather(location, metric, signal)
    A->>W: GET: temperature_unit=celsius
    alt Успешный актуальный ответ
        W-->>A: JSON погоды
        A-->>L: temperature, code
        L-->>H: tempC, code, fetchedAt
        H->>R: FETCH_SUCCESS(id, weather)
        R-->>C: Обновлённая карточка, показ в её units
    else Ошибка актуального запроса
        A-->>H: Отклонённый Promise через loadSavedWeather
        H->>R: FETCH_ERROR(id, message)
        R-->>C: Ошибка с сохранением предыдущего кэша
    end
    Note over H,W: Удаление, замена кэша/units или unmount → cleanup abort
    Note over H,R: Отменённый ответ не dispatch-ится, изменения списка сохраняет useSavedLocations
```

Refresh всегда получает Celsius, потому что кэш хранится в `tempC`. Это не сбрасывает выбранные
единицы карточки: `formatTemperature` преобразует кэш для отображения. На время загрузки кнопка
Refresh этой карточки отключена; другие карточки имеют собственные экземпляры хука.

## Динамика 4 — Error Boundary и локальное восстановление

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant D as ErrorDemo
    participant E as ErrorBoundary конкретной секции
    participant S as Дочерняя секция и её хуки
    participant A as App
    U->>D: Test error
    D->>D: setShouldThrow(true)
    D-->>E: throw во время следующего render
    E->>E: hasError=true, componentDidCatch → console.error
    E->>S: Заменить поддерево на fallback: unmount и cleanup эффектов
    Note over A,E: App и соседняя секция остаются смонтированными
    U->>E: Try again
    E->>E: hasError=false
    E->>S: Создать поддерево заново
    Note over S: Search: пустой черновик и idle, Saved: восстановление localStorage
    A->>S: При восстановлении SavedSection передать оставшийся pending
```

Два экземпляра одного класса `ErrorBoundary` изолируют секции. Они ловят ошибки дочернего рендера,
но не заменяют `.catch` сетевых запросов. Сетевые ошибки превращаются в UI-состояние; демонстрационная
ошибка рендера намеренно логируется. Если причина ошибки сохраняется, повторный рендер снова даст fallback.

## Владение состоянием и основные контракты

| Владелец                  | Данные                                      | Срок жизни / назначение                                       |
| ------------------------- | ------------------------------------------- | ------------------------------------------------------------- |
| `SearchBar`               | `query`, `units`, `validationError`         | Черновик формы до размонтирования секции                      |
| `useWeatherSearch`        | `activeRequest`, `selectedLocation`, `view` | Зафиксированный поиск и состояние результата                  |
| `App`                     | `pending: SavedLocation[]`                  | Очередь передачи сохранений между секциями                    |
| `useSavedLocations`       | `locations` через `useReducer`              | Живой список; начальные данные из хранилища                   |
| `useSavedLocationRefresh` | `request`                                   | Отдельный снимок запроса на каждую карточку                   |
| `useLocalStorage`         | `initial`, `writeError`                     | Начальное чтение и ошибки persistence, не второй живой список |
| `ErrorBoundary`           | `hasError`                                  | Собственное состояние каждого экземпляра границы              |

| Контракт        | Где определён                                                  | Значение                                                                 |
| --------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `SearchRequest` | `src/modules/weather-search/model/types.ts`                    | `{ query, units }` при submit                                            |
| `LocationMatch` | Тот же файл                                                    | Числовой ID, название, регион, страна, координаты                        |
| `WeatherView`   | Тот же файл                                                    | Discriminated union состояний поиска и результата                        |
| `SavedLocation` | `src/modules/saved-locations/model/types.ts`                   | Строковый ID, координаты, units, кэш tempC/code/fetchedAt, status, error |
| `SavedAction`   | `src/modules/saved-locations/model/savedLocationsReducer.ts`   | Именованные события чистого редьюсера                                    |
| `WeatherLoader` | `src/modules/saved-locations/model/useSavedLocationRefresh.ts` | Функция `(location, signal) → Promise<weather>` для внедрения загрузчика |

## Что означают UI, DAL и API в этом проекте

**UI** — React-компоненты в `ui/`, форма, вывод результатов и карточки. Компоненты карточек также
подключают хуки и отправляют actions, поэтому это не полностью пассивные представления.

**Model / orchestration** — хуки в `model/` и редьюсер: владение состоянием, запуск эффектов,
отмена, переходы статусов. **API-адаптер** — `weatherApi.ts`: HTTP, проверка ответа и преобразование
в типизированные данные. **Persistence** — `useLocalStorage` вместе с decoder из `storage.ts`.

Отдельной папки или универсального слоя `DAL` в коде нет. Его обязанности распределены между
API-адаптером и persistence. Поэтому точнее описывать проект как модули с UI, моделью, API и
общими адаптерами хранения, чем как три полностью независимых слоя. Смена поставщика погоды
потребует сохранить или адаптировать контракты поиска и текущей погоды; для карточек точкой
подмены уже служит `WeatherLoader`.

## Проверки вокруг приложения

Vitest + React Testing Library проверяют UI, хуки, редьюсер и взаимодействие секций.
`vitest.setup.ts` очищает localStorage между тестами и блокирует не замоканный `fetch`.
Oxlint и Oxfmt проверяют код и форматирование; TypeScript проверяет типы при сборке.
Husky запускает проверки перед commit/push, GitHub Actions — при push.
Эти инструменты не входят в runtime-контейнер SPA и не отправляют погоду пользователю.

Подробные результаты проверок: [VERIFICATION.md](../../VERIFICATION.md).
