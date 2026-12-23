<div align="center">

# Staples TCG

**Your Pokémon TCG collection, sorted and compared with what tournaments play.**

**[Download for Windows](../../releases/latest/download/staples-tcg.exe)** · [Español](README.md)

</div>

> [!NOTE]
> This is a simple app I made for personal use, with AI assistance. It may have bugs. If you find one, please open an [issue](../../issues).

![A list sorted into dividers, with the tournament usage of each card](capturas/list-en.png)

## What it does

- **Sorts your cards** into the 9 dividers of the Deck Crafter's Collection.
- **Shows how often each card is played** in recent tournaments.
- **Points out popular cards you are missing.**
- **Keeps several lists**, each with its own name.
- **Works in English and Spanish**, card texts included.
- **Needs no account** and works offline once your cards are downloaded.

| Divider | What its cards do |
|---|---|
| Attacking Pokémon | Knock out the opponent's Pokémon |
| Assist Pokémon | Help from the Bench |
| Card Draw | Draw cards or search for Trainers |
| Pokémon Search & Setup | Find and evolve your Pokémon |
| Energy Search & Attach | Give you the Energy to attack |
| Disruption & Pressure | Drag up or hinder the opponent |
| Switch & Retreat | Move your Active Pokémon |
| Recovery | Get back discarded cards |
| Other | Damage, healing, protection… |

## Install

1. Download [`staples-tcg.exe`](../../releases/latest/download/staples-tcg.exe).
2. Open it. There is nothing to install.

- **SmartScreen warning:** it appears because the program is unsigned. Choose **More info**, then **Run anyway**.
- **The window does not open on Windows 10:** install Microsoft's [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/).

## Quick guide

1. Open **Add cards and backups** and paste a Limitless or TCG Live list, in English or Spanish:

   ```
   4 Lillie's Determination MEG 119
   4 Ultra Ball MEG 131
   ```

2. Press **Add**. The cards are added to the list on screen.

| To… | Do this |
|---|---|
| Read a card and see its usage | Click its picture |
| Move it to another divider | Click its picture and pick one under **Divider** |
| Change the quantity | Type it over the card; 0 removes it |
| See what you are missing | Click **Missing**, at the top |
| Change the language | Use the button at the top right |
| Keep several lists | **New list**, at the top; switch between them with the drop-down |
| Take a card to another list | Click its picture and use **Move** or **Copy** |
| Find a card | Type in the search box; it looks in all your lists |
| Rename a list | **Rename**, at the top |
| Delete a list | **Delete this list**, in the panel; a copy is saved first |

### What counts as a staple?

A Trainer card played in at least **20%** of decks across the last 8 Standard tournaments on Limitless with 50 or more players. This is the app's own rule, not an official one.

## Your data

Your lists stay on your computer, in `%APPDATA%\staples-tcg`. One copy is saved per day, up to 30, and you can go back to any of them with **Restore backup**. A backup with several lists replaces all of them; one with a single list is added as a separate list.

The app only connects to download cards, images and tournament results, and to check GitHub for a new version. It does not send your lists; it only looks up the cards in them.

Since version 1.5.0, the `.exe` is built in this repository, in the open, under [Actions](../../actions).

<details>
<summary><b>For developers</b></summary>

You need Python 3.

```
pip install -r requirements.txt
python main.py
```

| File | Contents |
|---|---|
| `clasificar.js` | Dividers, rules and staple percentage (`STAPLE`) |
| `index.html` | Interface and downloads |
| `idiomas.js` | Texts in Spanish and English |
| `main.py` | Window, files and images |

Tests: `node test.js`, `python test_main.py` and `python test_interfaz.py`.

</details>

## Credits and license

Data from [pokemon-tcg-data](https://github.com/PokemonTCG/pokemon-tcg-data), [TCGdex](https://tcgdex.dev) and [Limitless](https://limitlesstcg.com).

Copyright (C) 2026 ZimCs. Code under the [GPL-3.0](LICENSE), with no warranty. Fan project, not affiliated with Nintendo, Creatures, GAME FREAK or The Pokémon Company. Card names, texts and images belong to their owners and are not covered by the license.
