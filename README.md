<div align="center">

# Staples TCG

**Tu colección de Pokémon TCG, ordenada y comparada con lo que se juega en torneos.**

[![Versión](https://img.shields.io/github/v/release/ZimCs/staples-tcg-app?label=versi%C3%B3n&color=c8202f)](../../releases/latest)
[![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-2b78b8)](../../releases/latest)
[![Licencia](https://img.shields.io/badge/licencia-GPL--3.0-47800f)](LICENSE)

**[Descargar para Windows](../../releases/latest/download/staples-tcg.exe)** · [Guía rápida](#guía-rápida) · [English](README.en.md)

</div>

> [!NOTE]
> Es una app sencilla que hice para uso personal, con asistencia de IA. Puede tener errores. Si encuentras uno, cuéntalo en [Issues](../../issues).

![Una lista ordenada en separadores, con el uso de cada carta en torneos](capturas/lista.png)

## Qué hace

- **Ordena tus cartas** en los 9 separadores de la Deck Crafter's Collection.
- **Muestra cuánto se juega cada una** en los torneos recientes.
- **Señala las cartas muy usadas que te faltan.**
- **Guarda varias listas**, cada una con su nombre.
- **Está en español e inglés**, también los textos de las cartas.
- **No pide cuenta** y, una vez descargadas las cartas, funciona sin conexión.

| Separador | Para qué sirven sus cartas |
|---|---|
| Pokémon atacantes | Noquean a los Pokémon rivales |
| Pokémon de apoyo | Ayudan desde la Banca |
| Robo de cartas | Roban o buscan Entrenadores |
| Buscar y preparar Pokémon | Encuentran y evolucionan a tus Pokémon |
| Buscar y unir Energía | Dan Energía para atacar |
| Disrupción y presión | Arrastran o estorban al rival |
| Cambio y retirada | Mueven a tu Pokémon Activo |
| Recuperación | Recuperan cartas descartadas |
| Otras | Daño, curación, protección… |

## Instalación

1. Descarga [`staples-tcg.exe`](../../releases/latest/download/staples-tcg.exe).
2. Ábrelo. No hay que instalar nada.

- **Aviso de SmartScreen:** sale porque el programa no está firmado. Pulsa **Más información** y luego **Ejecutar de todas formas**.
- **La ventana no abre en Windows 10:** instala [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/), de Microsoft.

## Guía rápida

1. Abre **Añadir cartas y respaldos** y pega una lista de Limitless o TCG Live, en español o inglés:

   ```
   4 Lillie's Determination MEG 119
   4 Ultra Ball MEG 131
   ```

2. Pulsa **Añadir**. Las cartas se suman a la lista que tienes a la vista.

| Para… | Haz esto |
|---|---|
| Leer una carta y ver su uso | Pulsa su imagen |
| Cambiarla de separador | Pulsa su imagen y elige otro en **Separador** |
| Cambiar la cantidad | Escríbela sobre la carta; con 0 se quita |
| Ver qué te falta | Pulsa **Te faltan**, arriba |
| Cambiar de idioma | Usa el botón de arriba a la derecha |
| Tener varias listas | **Nueva lista**, arriba; cambia entre ellas con el desplegable |
| Llevar una carta a otra lista | Pulsa su imagen y usa **Mover** o **Copiar** |
| Encontrar una carta | Escribe en el buscador; mira en todas tus listas |
| Cambiar el nombre de una lista | **Renombrar**, arriba |
| Borrar una lista | **Borrar esta lista**, en el panel; antes se guarda una copia |

![Ficha de Night Stretcher con su texto en español y su uso en torneos](capturas/ficha.png)

### ¿Qué cuenta como staple?

Una carta de Entrenador que aparece en al menos el **20 %** de los mazos de los últimos 8 torneos Standard de Limitless con 50 jugadores o más. Es un criterio propio, no oficial.

## Tus datos

Tus listas se quedan en tu equipo, en `%APPDATA%\staples-tcg`. Se guarda una copia por día, hasta 30, y puedes volver a cualquiera con **Restaurar respaldo**. Un respaldo con varias listas las reemplaza todas; uno con una sola se añade como lista aparte.

La app solo se conecta para descargar cartas, imágenes y resultados de torneos, y para ver en GitHub si hay una versión nueva. No envía tus listas; solo consulta las cartas que contienen.

Desde la versión 1.5.0, el `.exe` se compila en este repositorio, a la vista en [Actions](../../actions).

<details>
<summary><b>Para desarrolladores</b></summary>

Necesitas Python 3.

```
pip install -r requirements.txt
python main.py
```

| Archivo | Contenido |
|---|---|
| `clasificar.js` | Separadores, reglas y porcentaje de staple (`STAPLE`) |
| `index.html` | Interfaz y descargas |
| `idiomas.js` | Textos en español e inglés |
| `main.py` | Ventana, archivos e imágenes |

Pruebas: `node test.js`, `python test_main.py` y `python test_interfaz.py`.

</details>

## Créditos y licencia

Datos de [pokemon-tcg-data](https://github.com/PokemonTCG/pokemon-tcg-data), [TCGdex](https://tcgdex.dev) y [Limitless](https://limitlesstcg.com).

Copyright (C) 2026 ZimCs. Código bajo licencia [GPL-3.0](LICENSE), sin garantía.

Proyecto de fans, sin relación con Nintendo, Creatures, GAME FREAK ni The Pokémon Company. Los nombres, textos e imágenes de las cartas son de sus dueños y la licencia no los cubre.
