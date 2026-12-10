# Architecture diagrams / Диаграммы архитектуры

Both languages describe the same implementation and use matching filenames and diagram IDs.
Обе версии описывают одну реализацию; имена файлов и идентификаторы узлов совпадают.

| View / Представление                           | English                                     | Русский                                     |
| ---------------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| Full architecture / Полная архитектура         | [Architecture](./en/ARCHITECTURE.md)        | [Архитектура](./ru/ARCHITECTURE.md)         |
| Dependency overview / Общая карта              | [Dependencies](./en/DEPENDENCIES.md)        | [Зависимости](./ru/DEPENDENCIES.md)         |
| Dependency map source / Исходник общей карты   | [Mermaid](./en/dependency-map.mermaid)      | [Mermaid](./ru/dependency-map.mermaid)      |
| L1: context / Контекст                         | [Mermaid](./en/01-context.mermaid)          | [Mermaid](./ru/01-context.mermaid)          |
| L2: containers / Контейнеры                    | [Mermaid](./en/02-containers.mermaid)       | [Mermaid](./ru/02-containers.mermaid)       |
| L3: composition / Композиция                   | [Mermaid](./en/03-composition.mermaid)      | [Mermaid](./ru/03-composition.mermaid)      |
| L3: weather search / Поиск погоды              | [Mermaid](./en/04-weather-search.mermaid)   | [Mermaid](./ru/04-weather-search.mermaid)   |
| L3: saved locations / Сохранённые города       | [Mermaid](./en/05-saved-locations.mermaid)  | [Mermaid](./ru/05-saved-locations.mermaid)  |
| Search flow / Сценарий поиска                  | [Mermaid](./en/06-search-flow.mermaid)      | [Mermaid](./ru/06-search-flow.mermaid)      |
| Persistence flow / Сохранение и восстановление | [Mermaid](./en/07-persistence-flow.mermaid) | [Mermaid](./ru/07-persistence-flow.mermaid) |
| Refresh flow / Обновление карточки             | [Mermaid](./en/08-refresh-flow.mermaid)     | [Mermaid](./ru/08-refresh-flow.mermaid)     |
| Recovery flow / Восстановление секции          | [Mermaid](./en/09-recovery-flow.mermaid)    | [Mermaid](./ru/09-recovery-flow.mermaid)    |

For rendered diagrams, open `ARCHITECTURE.md` or `DEPENDENCIES.md` in a Markdown preview with Mermaid support.
Files ending in `.mermaid` contain raw diagram source, without Markdown fences.

Для просмотра схем откройте `ARCHITECTURE.md` или `DEPENDENCIES.md` в Markdown Preview с поддержкой Mermaid.
Файлы `.mermaid` содержат исходный код диаграмм без Markdown-обёртки.

When editing a diagram, update its Markdown block and matching `.mermaid` file in both languages.
При изменении схемы обновляйте Markdown-блок и соответствующий `.mermaid` в обеих версиях.
