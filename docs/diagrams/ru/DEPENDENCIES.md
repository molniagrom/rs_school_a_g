# Общая карта зависимостей

[English version](../en/DEPENDENCIES.md) · [Все диаграммы](../README.md)

Откройте Markdown Preview с включённым плагином Mermaid в WebStorm.
Исходник диаграммы: [dependency-map.mermaid](./dependency-map.mermaid).
Полное описание: [ARCHITECTURE.md](./ARCHITECTURE.md).

```mermaid
flowchart TB
    App["App<br/>Композиция и очередь сохранений"]
    Search["SearchSection<br/>Граница ошибок поиска"]
    Saved["SavedSection<br/>Граница ошибок списка"]
    Weather["weather-search<br/>Форма, результаты, useWeatherSearch"]
    Locations["saved-locations<br/>Карточки, reducer, хуки списка"]
    API["weatherApi<br/>HTTP и проверка ответов"]
    Storage["useLocalStorage<br/>Чтение, запись, ошибки"]
    Local[("localStorage")]
    Meteo["Open-Meteo"]

    App --> Search
    App --> Saved
    Search --> Weather
    Search -.->|"Сохранение через очередь App"| App
    App -->|"pending"| Saved
    Saved --> Locations
    Saved -->|"Внедряет загрузчик погоды"| Locations
    Weather --> API
    Saved -->|"Загрузчик использует API"| API
    Locations --> Storage
    Storage --> Local
    API --> Meteo
```
