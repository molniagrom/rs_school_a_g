# Weather Dashboard — C4 and data flows

[Русская версия](../ru/ARCHITECTURE.md) · [Dependency overview](./DEPENDENCIES.md) · [All diagrams](../README.md)

This describes the implementation as of 2026-12-10, not a proposed architecture.
The diagrams use Mermaid `flowchart` for C4 context, container, and component views, and
`sequenceDiagram` for runtime interactions. A C4 component represents an architectural
responsibility and may include several React components or functions.

## Reading the diagrams

- **L1, context:** users and external systems.
- **L2, containers:** where code runs and data lives. A C4 container is an execution unit, not necessarily Docker.
- **L3, components:** modules, UI, hooks, and adapters inside the browser application.
- **Runtime views:** the order of search, save, refresh, and recovery actions.

Structural arrows describe calls, dependencies, or data transfers, not execution order.
Dashed arrows indicate results, callbacks, or injected dependencies, as specified by their labels.

## L1 — system context

```mermaid
flowchart LR
    user["User<br/>Searches cities, saves and refreshes weather"]
    app["Weather Dashboard<br/>Software system<br/>Search, current weather, saved cities"]
    meteo["Open-Meteo<br/>External system<br/>Geocoding and current weather"]
    user -->|"Browser interactions"| app
    app -->|"HTTPS GET: city name or coordinates"| meteo
    meteo -.->|"JSON: matches or weather"| app
```

The application calls Open-Meteo from the browser. It has no custom backend, server database,
registration, or API keys. Saved cities belong to the browser origin; they are not associated
with a server account or synchronized across devices.

## L2 — containers and runtime environment

```mermaid
flowchart LR
    user["User"]
    subgraph system["Weather Dashboard — system boundary"]
        spa["Browser SPA<br/>React + TypeScript + CSS Modules<br/>Single application container"]
    end
    subgraph platform["Browser environment"]
        storage[("localStorage<br/>Saved cities as JSON<br/>weather-dashboard.locations.v1")]
    end
    geo["Open-Meteo Geocoding API<br/>geocoding-api.open-meteo.com/v1/search"]
    forecast["Open-Meteo Forecast API<br/>api.open-meteo.com/v1/forecast"]
    user -->|"Forms, city selection, Save / Refresh / Remove"| spa
    spa -->|"Read at initialization; write after changes"| storage
    spa -->|"HTTPS GET: name, count=100, language=en"| geo
    spa -->|"HTTPS GET: coordinates, current, temperature_unit"| forecast
```

`localStorage` is platform storage, not a separate server container. `app`, `weather-search`,
`saved-locations`, and `shared` belong to the same SPA and are not deployed independently.
Vite produces static files in `dist/`; a specific production host is not defined here.

## L3 — application composition and module boundaries

```mermaid
flowchart TB
    main["main.tsx<br/>createRoot + StrictMode + global.css"]
    app["App<br/>Screen composition<br/>pending: SavedLocation[] queue"]
    header["DashboardHeader<br/>Title and introduction"]
    subgraph searchBoundary["ErrorBoundary: Search — separate instance"]
        search["SearchSection<br/>Connects search UI and useWeatherSearch"]
        searchDemo["ErrorDemo: search<br/>Demonstration render error"]
    end
    subgraph savedBoundary["ErrorBoundary: Saved locations — separate instance"]
        saved["SavedSection<br/>Processes pending and injects loadSavedWeather"]
        savedDemo["ErrorDemo: saved locations<br/>Demonstration render error"]
    end
    weather["modules/weather-search<br/>Public index.ts<br/>Search, result, hook, fetchCurrentWeather"]
    locations["modules/saved-locations<br/>Public index.ts<br/>List, state hook, SavedLocation"]
    mapping["createSavedLocation<br/>WeatherView success → SavedLocation"]
    shared["shared<br/>ErrorBoundary, useLocalStorage,<br/>toCelsius, formatTemperature"]
    main -->|"Mounts"| app
    app -->|"Renders"| header
    app -->|"onSave"| search
    search -.->|"Ready record: append to pending"| app
    app -->|"pending + onProcessed"| saved
    saved -.->|"onProcessed: remove applied batch"| app
    search -->|"Public UI and useWeatherSearch"| weather
    search -->|"Map result on Save"| mapping
    mapping -->|"toCelsius"| shared
    saved -->|"useSavedLocations + SavedLocations"| locations
    saved -->|"loadSavedWeather calls fetchCurrentWeather"| weather
    saved -.->|"Injects WeatherLoader through props"| locations
    locations -->|"Storage and temperature formatting"| shared
    app -->|"Two ErrorBoundary instances"| shared
```

`SearchSection` and `SavedSection` live in `app`, which connects the modules.
`createSavedLocation` uses both modules' types without moving list ownership into search.
`saved-locations` does not import `weather-search`: it receives a `WeatherLoader` function.
Its current implementation in `SavedSection` uses the exported `fetchCurrentWeather` function.

## L3 — weather-search internals

```mermaid
flowchart TB
    section["SearchSection — app"]
    subgraph module["modules/weather-search"]
        panel["SearchPanel<br/>Form section"]
        bar["SearchBar<br/>useState: query, units, validationError<br/>trim and empty-input validation"]
        fields["SearchFormFields<br/>CityField, UnitsField, ValidationMessage"]
        hook["useWeatherSearch<br/>activeRequest, selectedLocation, view<br/>Two useEffect hooks and AbortController"]
        result["WeatherResult<br/>idle / searching / matches / loading / success / error<br/>Retry and Save"]
        matches["LocationMatches<br/>Cities with region and country"]
        details["WeatherDetails<br/>Temperature, units, weather-code description"]
        api["weatherApi.ts<br/>searchLocations + fetchCurrentWeather<br/>getJson: fetch, HTTP and data validation"]
        types["model/types.ts<br/>SearchRequest, LocationMatch,<br/>CurrentWeather, WeatherView, Units"]
    end
    geo["Geocoding API"]
    forecast["Forecast API"]
    section -->|"onSearch"| panel
    panel -->|"Passes callback"| bar
    bar -->|"value, onChange, error"| fields
    bar -.->|"submit: SearchRequest via SearchPanel and SearchSection"| hook
    section -->|"Uses hook and receives handlers"| hook
    section -->|"view, onSelect, onRetry, onSave"| result
    hook -.->|"Returns view to SearchSection"| section
    result -->|"locations + onSelect"| matches
    result -->|"location + weather + units"| details
    result -.->|"Selection / Retry via SearchSection callback"| hook
    hook -->|"Request inside effect + AbortSignal"| api
    api -->|"Search by name"| geo
    api -->|"Weather by coordinates"| forecast
    hook -->|"State contracts"| types
    api -->|"Input and result contracts"| types
```

`SearchBar` owns the draft. The hook receives a `{ query, units }` snapshot only on submit.
Later form edits neither start a request nor change the submitted units. The first effect loads
city matches; after selection, the second loads weather. `fetchedAt` records weather retrieval
time. `WeatherResult` neither fetches data nor persists the saved list.

## L3 — saved-locations internals and persistence

```mermaid
flowchart TB
    section["SavedSection — app<br/>pending → dispatch SAVE<br/>loadSavedWeather: fetch in metric"]
    subgraph module["modules/saved-locations"]
        model["useSavedLocations<br/>Owns locations via useReducer<br/>useEffect persists changes"]
        reducer["savedLocationsReducer — pure function<br/>SAVE, REMOVE, FETCH_START,<br/>FETCH_SUCCESS, FETCH_ERROR"]
        decode["storage.ts<br/>decodeLocations → decodeLocation → decodeWeather<br/>Validation, deduplication, normalization"]
        list["SavedLocations<br/>List, empty state, storageError"]
        card["SavedLocationCard — instance per city<br/>Temperature, fetchedAt, status<br/>Refresh and Remove"]
        refresh["useSavedLocationRefresh — instance per card<br/>request + useEffect + AbortController<br/>Checks current weather and units"]
    end
    storageHook["shared/useLocalStorage<br/>Lazy read and decode<br/>save and read/write errors"]
    temp["shared/temperature<br/>formatTemperature: tempC → °C or °F"]
    db[("localStorage<br/>JSON")]
    api["weather-search / fetchCurrentWeather<br/>Called through the app adapter only"]
    section -->|"Uses state and dispatch"| model
    model -->|"useReducer"| reducer
    model -->|"key, fallback, decodeLocations"| storageHook
    storageHook -->|"Injected decoder"| decode
    storageHook -->|"getItem / setItem"| db
    section -->|"locations, dispatch, storageError, loadWeather"| list
    list -->|"One record and shared dependencies"| card
    card -->|"location, dispatch, loadWeather"| refresh
    card -->|"tempC and units"| temp
    card -.->|"Remove: dispatch REMOVE"| reducer
    refresh -.->|"dispatch FETCH_START / SUCCESS / ERROR"| reducer
    section -->|"Implements WeatherLoader"| api
    refresh -.->|"Calls injected loadWeather"| section
```

The `dispatch → reducer` arrows represent event routing: React invokes the reducer through
`useReducer` in `useSavedLocations`. Cards do not import and call the reducer directly.

On restoration, `decodeLocations` validates structure, coordinates, and cache, deduplicates IDs,
and sets `success` when weather exists or `idle` otherwise. Old loading/error states are not
resumed. A failed read does not cause the initial empty fallback to overwrite storage automatically.
Later list changes are saved through an effect. Failed writes leave the list usable in memory
and display a warning.

## Runtime 1 — search and city selection

```mermaid
sequenceDiagram
    actor U as User
    participant F as SearchBar
    participant S as SearchSection
    participant H as useWeatherSearch
    participant A as weatherApi
    participant G as Geocoding API
    participant W as Forecast API
    participant R as WeatherResult
    U->>F: Enter query and select units
    Note over F: Draft edits do not trigger requests
    U->>F: Submit
    F->>F: trim and validate non-empty city
    F->>S: onSearch({query, units})
    S->>H: handleSearch
    H->>H: selectedLocation=null, view=searching, activeRequest=request
    H->>A: useEffect → searchLocations(query, signal)
    A->>G: GET /v1/search
    G-->>A: Matches as JSON
    A-->>H: Validated LocationMatch[]
    H-->>S: view=matches
    S->>R: Show matches or empty result
    U->>R: Select a city
    R->>H: onSelect via SearchSection
    H->>H: view=loading, selectedLocation with active request units
    H->>A: useEffect → fetchCurrentWeather(location, units, signal)
    A->>W: GET /v1/forecast
    W-->>A: Current weather as JSON
    A-->>H: Validated CurrentWeather
    H-->>S: view=success, weather, units, fetchedAt
    S->>R: WeatherDetails + Save location
    Note over H,R: Request failure → view=error + Retry, aborted responses are ignored
```

Retry repeats the weather request when a city has been selected; otherwise it repeats geocoding.
Effect cleanup calls `abort()`, and responses are checked against `signal.aborted` before use.

## Runtime 2 — saving, replacement, and restoration

```mermaid
sequenceDiagram
    actor U as User
    participant S as SearchSection
    participant M as createSavedLocation
    participant A as App
    participant SS as SavedSection
    participant H as useSavedLocations
    participant R as savedLocationsReducer
    participant L as useLocalStorage
    participant B as localStorage
    U->>S: Save location for a successful result
    S->>M: WeatherView with status=success
    M-->>S: SavedLocation: String(id), tempC, units, fetchedAt
    S->>A: onSave(location)
    A->>A: Append to pending
    A->>SS: Pass pending on render
    SS->>H: Effect: dispatch SAVE for each record
    H->>R: state + SAVE
    R-->>H: Add new ID or replace existing record
    SS->>A: onProcessed(batch)
    A->>A: Remove processed objects from pending
    H->>L: Effect after locations change: save(locations)
    L->>B: JSON.stringify + setItem
    Note over A,SS: While the list section shows fallback, pending stays in App
    Note over H,B: After reload / remount
    H->>L: Initialize hook
    L->>B: getItem
    B-->>L: JSON or absent value
    L->>L: JSON.parse + decodeLocations or fallback on failure
    L-->>H: initialValue and readError
    H->>H: Initialize useReducer
```

Saving and restoration are separate phases, not one continuous request. `pending` lives in
`App` memory: it survives a child section failure, but not a page reload. The saved list is
restored from localStorage; the unsaved search draft is not.

## Runtime 3 — independent card refresh

```mermaid
sequenceDiagram
    actor U as User
    participant C as SavedLocationCard
    participant H as useSavedLocationRefresh
    participant R as useReducer in useSavedLocations
    participant L as loadSavedWeather in SavedSection
    participant A as fetchCurrentWeather
    participant W as Forecast API
    U->>C: Refresh
    C->>H: refresh()
    H->>R: FETCH_START(id)
    H->>H: setRequest: record snapshot
    H->>L: useEffect → loadWeather(request, signal)
    L->>A: fetchCurrentWeather(location, metric, signal)
    A->>W: GET: temperature_unit=celsius
    alt Successful current response
        W-->>A: Weather JSON
        A-->>L: temperature, code
        L-->>H: tempC, code, fetchedAt
        H->>R: FETCH_SUCCESS(id, weather)
        R-->>C: Updated card, display in its units
    else Current request fails
        A-->>H: Rejected Promise through loadSavedWeather
        H->>R: FETCH_ERROR(id, message)
        R-->>C: Error with previous cache preserved
    end
    Note over H,W: Removal, cache/units replacement, or unmount → cleanup abort
    Note over H,R: Aborted responses do not dispatch, useSavedLocations persists list changes
```

Refresh always fetches Celsius because the cache stores `tempC`. It does not reset the card's
chosen units: `formatTemperature` converts the cache for display. Its Refresh button is disabled
while loading; other cards have their own hook instances.

## Runtime 4 — Error Boundary and local recovery

```mermaid
sequenceDiagram
    actor U as User
    participant D as ErrorDemo
    participant E as ErrorBoundary for this section
    participant S as Child section and its hooks
    participant A as App
    U->>D: Test error
    D->>D: setShouldThrow(true)
    D-->>E: throw during the next render
    E->>E: hasError=true, componentDidCatch → console.error
    E->>S: Replace subtree with fallback: unmount and effect cleanup
    Note over A,E: App and the neighboring section remain mounted
    U->>E: Try again
    E->>E: hasError=false
    E->>S: Create child subtree again
    Note over S: Search: empty draft and idle, Saved: restore localStorage
    A->>S: Pass remaining pending when SavedSection recovers
```

Two instances of the same `ErrorBoundary` class isolate the sections. They catch child render
errors, not asynchronous request failures. Network errors become explicit UI state through
`.catch`; demonstration render errors are intentionally logged. If the cause persists, the
next render returns to fallback.

## State ownership and core contracts

| Owner                     | Data                                        | Lifetime / purpose                                          |
| ------------------------- | ------------------------------------------- | ----------------------------------------------------------- |
| `SearchBar`               | `query`, `units`, `validationError`         | Form draft until section unmount                            |
| `useWeatherSearch`        | `activeRequest`, `selectedLocation`, `view` | Submitted search and result state                           |
| `App`                     | `pending: SavedLocation[]`                  | Queue transferring saves between sections                   |
| `useSavedLocations`       | `locations` via `useReducer`                | Live list initialized from storage                          |
| `useSavedLocationRefresh` | `request`                                   | Separate request snapshot per card                          |
| `useLocalStorage`         | `initial`, `writeError`                     | Initial read and persistence errors, not a second live list |
| `ErrorBoundary`           | `hasError`                                  | Independent state per boundary instance                     |

| Contract        | Definition                                                     | Meaning                                                                  |
| --------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `SearchRequest` | `src/modules/weather-search/model/types.ts`                    | Submitted `{ query, units }`                                             |
| `LocationMatch` | Same file                                                      | Numeric ID, name, region, country, coordinates                           |
| `WeatherView`   | Same file                                                      | Discriminated union of search and result states                          |
| `SavedLocation` | `src/modules/saved-locations/model/types.ts`                   | String ID, coordinates, units, tempC/code/fetchedAt cache, status, error |
| `SavedAction`   | `src/modules/saved-locations/model/savedLocationsReducer.ts`   | Named pure-reducer events                                                |
| `WeatherLoader` | `src/modules/saved-locations/model/useSavedLocationRefresh.ts` | Injected `(location, signal) → Promise<weather>` function                |

## UI, DAL, and API responsibilities

**UI** consists of React components under `ui/`, the form, results, and cards. Cards also connect
hooks and dispatch actions, so they are not entirely passive views.

**Model / orchestration** consists of hooks under `model/` and the reducer: state ownership,
effects, cancellation, and status transitions. The **API adapter**, `weatherApi.ts`, handles HTTP,
response validation, and typed results. **Persistence** combines `useLocalStorage` with the
decoder in `storage.ts`.

There is no separate `DAL` directory or universal DAL layer. Its responsibilities are distributed
between the API adapter and persistence. This is a modular application with UI, model, API, and
shared storage adapters rather than three fully independent layers. Replacing the weather
provider requires preserving or adapting the search and weather contracts. For saved cards,
`WeatherLoader` already provides an injection point.

## Verification tooling

Vitest + React Testing Library verify UI, hooks, reducer behavior, and section interactions.
`vitest.setup.ts` clears localStorage between tests and blocks unmocked `fetch` calls.
Oxlint and Oxfmt check code and formatting; TypeScript checks types during the build.
Husky runs checks before commit/push, and GitHub Actions runs checks on push.
These tools are not part of the runtime SPA container.

See [VERIFICATION.md](../../VERIFICATION.md) for detailed verification results.
