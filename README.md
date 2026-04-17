# ADA — Atlas Dinámico de la Antigüedad

Plataforma educativa de código abierto para visualizar la convergencia del tiempo, el espacio y el pensamiento en el mundo antiguo. Explora la evolución de imperios y las redes de contacto de las figuras intelectuales más influyentes de la historia.

## Inicio rápido

```bash
npm install
npm run dev
```

## Stack tecnológico

- **React 19** + Vite + TypeScript
- **MapLibre GL JS** via `react-map-gl` para renderizado cartográfico
- **Flubber** para interpolación/morphing suave de polígonos
- **Turf.js** para análisis geoespacial

## Estructura del proyecto

```
data/              → Capa de datos Git-based (fuente de verdad)
  imperios/        → Polígonos temporales por civilización
  biografias/      → Eventos, rutas y grafos de contacto
  geografia/       → Ríos, rutas comerciales (GeoJSON)
  hitos/           → Batallas, fundaciones, lugares sagrados

src/
  components/      → Componentes React (Map, Timeline, SidePanel)
  hooks/           → Hooks personalizados (useTimeline, useEmpires)
  utils/           → Interpolación de polígonos, utilidades de tiempo
  types/           → Tipos TypeScript globales
  data/            → Loaders para los datos de /data
```

## Contribuir datos

Toda la información histórica reside en archivos JSON y GeoJSON dentro de `/data` sacados de http://github.com/aourednik/historical-basemaps. Aconsejo remontarse a ese repositorio para encontrar apps similares. Para contribuir:

1. Fork del repositorio
2. Edita o crea archivos en `/data` siguiendo los esquemas existentes
3. Abre un Pull Request

## Licencia

MIT
