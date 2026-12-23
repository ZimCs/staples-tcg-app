# Staples TCG

Organiza tu colección de cartas de Pokémon TCG en los 9 separadores de la Deck Crafter's Collection y mira cuáles se juegan de verdad en torneos.

*[English below](#english)*

- Reparte las cartas sola: atacantes, apoyo, robo, búsqueda, energía, disrupción, cambio, recuperación y otras.
- Muestra en qué porcentaje de los mazos de torneo aparece cada carta.
- Señala las cartas muy usadas que te faltan.
- Textos de las cartas en español o en inglés; el idioma se cambia con un botón.
- Funciona sin cuenta. Una vez descargadas las cartas, también sin conexión.

## Instalar en Windows

1. Descarga `staples-tcg.exe` desde [Releases](../../releases/latest).
2. Ábrelo. No hay que instalar nada.

El programa no está firmado, así que Windows puede mostrar un aviso: pulsa **Más información** y **Ejecutar de todas formas**. Si la ventana no abre en Windows 10, instala [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/).

## Guía rápida

1. Abre **Añadir cartas y respaldos** y pega una lista de Limitless o TCG Live, en inglés o español:

   ```
   4 Lillie's Determination MEG 119
   4 Ultra Ball MEG 131
   ```

2. Pulsa **Añadir**. Las cartas se suman a las que ya tienes.
3. Pulsa una carta para ver su texto y su uso, o para cambiarla de separador.
4. Cambia la cantidad sobre la propia carta; con 0 se quita.
5. Al final está la lista de cartas muy usadas que te faltan.

**¿Qué es una staple?** Aquí, una carta de Entrenador que aparece en al menos el 20 % de los mazos de los últimos 8 torneos Standard de Limitless con 50 jugadores o más. El porcentaje se cambia en `STAPLE`, en `clasificar.js`.

## Tus datos

Se guardan solo en tu equipo, en `%APPDATA%\staples-tcg` (Windows) o `~/.local/share/staples-tcg` (Linux):

- `coleccion.json`: tu colección.
- `copias/`: una copia por día, las últimas 30. Se recuperan con **Restaurar respaldo**.
- `cartas.json`, `uso.json` e `imagenes/`: descargas. Se pueden borrar.

## Ejecutar desde el código

Necesitas Python 3.

```
pip install -r requirements.txt
python main.py
```

En Linux hace falta también GTK con WebKit. En Fedora: `sudo dnf install python3-gobject webkit2gtk4.1`.

Pruebas:

```
node test.js
python test_main.py
python test_interfaz.py
```

| Archivo | Contenido |
|---|---|
| `clasificar.js` | Separadores y reglas para clasificar |
| `index.html` | Interfaz y descargas |
| `idiomas.js` | Textos en español e inglés |
| `main.py` | Ventana, archivos e imágenes |

## Fuentes

Cartas de [pokemon-tcg-data](https://github.com/PokemonTCG/pokemon-tcg-data) y [TCGdex](https://tcgdex.dev). Torneos de [Limitless](https://limitlesstcg.com).

## Licencia

Copyright (C) 2026 ZimCs. El código se distribuye bajo la [GPL-3.0](LICENSE), sin garantía.

Proyecto de fans, sin relación con Nintendo, Creatures, GAME FREAK ni The Pokémon Company. Los nombres, textos e imágenes de las cartas son de sus dueños y la licencia no los cubre.

## English

Sorts your Pokémon TCG collection into the 9 dividers of the Deck Crafter's Collection and shows how often each card is played in tournaments, including popular cards you are missing.

1. Download `staples-tcg.exe` from [Releases](../../releases/latest) and open it. It is unsigned, so Windows may warn you: choose **More info**, then **Run anyway**.
2. The button at the top right switches between English and Spanish.
3. Open **Add cards and backups**, paste a Limitless or TCG Live list and press **Add**.
4. Click a card to read its text, see its usage or move it to another divider.

Your collection stays on your computer, in `%APPDATA%\staples-tcg`, with one backup per day. No account needed.

Licensed under the [GPL-3.0](LICENSE). Fan project, not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company.
