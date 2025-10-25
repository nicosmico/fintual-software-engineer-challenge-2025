# Desafío para Software Engineer en Fintual

Nombre: Nicolás Bustamante

## Descripción del Problema

> Construct a simple Portfolio class that has a collection of Stocks. Assume each Stock has a “Current Price” method that receives the last available price. Also, the Portfolio class has a collection of “allocated” Stocks that represents the distribution of the Stocks the Portfolio is aiming (i.e. 40% META, 60% APPL)
> Provide a portfolio rebalance method to know which Stocks should be sold and which ones should be bought to have a balanced Portfolio based on the portfolio’s allocation.
> Add documentation/comments to understand your thinking process and solution

## Archivos Importantes

* `src/portfolio.ts`: Contiene la clase `Portfolio`, los tipos de datos asociados y la lógica de negocio principal para el rebalanceo.
* `src/stock.ts`: Define la clase `Stock`y el *mock* que simula la API de precios.
* `src/main.ts`: Punto de entrada de la aplicación. Configura un escenario de ejemplo e imprime el resultado del rebalanceo en la consola.
* `portfolio.test.ts`: Pruebas unitarias para la clase `Portfolio`, cubriendo los distintos casos de uso y validaciones.

## Consideraciones de la Solución

- El proyecto se desarrolló en TypeScript con Deno.
- Se asumió que para crear un Portafolio se debe definir la cantidad de acciones a comprar. En vez de definir un capital inicial junto con la distribución de stocks.

### Mejoras a Futuro

- Indexar `currentStocks` y `allocatedStocks` en `Portfolio` para reducir la complejidad de las búsquedas en los métodos de la clase.

### Uso de IA
- Se usó IA para aclarar dudas relacionadas a la ambiguedad del problema
- Los tests y el README fueron generados con Gemini
- Enlace al chat: https://gemini.google.com/share/4b855b343d6a


## Cómo Ejecutar

### 1. Instalación

Este proyecto utiliza [Deno](https://deno.com/). Asegúrate de tenerlo instalado siguiendo la [guía oficial de instalación](https://deno.com/manual/getting_started/installation).

### 2. Comandos

El archivo `deno.json` define las tareas necesarias para ejecutar y probar el proyecto.

**Ejecutar el programa principal (main.ts):**

```sh
deno task start
````

**Ejecutar en modo "watch" (desarrollo):**

```sh
deno task dev
```

**Ejecutar las pruebas:**

```sh
deno task test
```
