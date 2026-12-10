# Dependency overview

[Русская версия](../ru/DEPENDENCIES.md) · [All diagrams](../README.md)

Open Markdown Preview with the Mermaid plugin enabled in WebStorm.
Diagram source: [dependency-map.mermaid](./dependency-map.mermaid).
Detailed architecture: [ARCHITECTURE.md](./ARCHITECTURE.md).

```mermaid
flowchart TB
    App["App<br/>Composition and pending saves"]
    Search["SearchSection<br/>Search error boundary"]
    Saved["SavedSection<br/>Saved-list error boundary"]
    Weather["weather-search<br/>Form, results, useWeatherSearch"]
    Locations["saved-locations<br/>Cards, reducer, list hooks"]
    API["weatherApi<br/>HTTP and response validation"]
    Storage["useLocalStorage<br/>Read, write, errors"]
    Local[("localStorage")]
    Meteo["Open-Meteo"]

    App --> Search
    App --> Saved
    Search --> Weather
    Search -.->|"Save through the App queue"| App
    App -->|"pending"| Saved
    Saved --> Locations
    Saved -->|"Injects weather loader"| Locations
    Weather --> API
    Saved -->|"Loader uses API"| API
    Locations --> Storage
    Storage --> Local
    API --> Meteo
```
