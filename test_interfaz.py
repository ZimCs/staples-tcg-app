# python test_interfaz.py
import json, sys, tempfile, time, traceback
from pathlib import Path
import webview
from main import Api, servidor

carta = lambda nombre, n: {"cantidad": n, "nombre": nombre, "set": "", "numero": ""}
uso = lambda nombre, listas: {"nombre": nombre, "set": "", "numero": "", "listas": listas, "copias": listas * 2, "mazos": {}}


def probar(ventana, d):
    js = ventana.evaluate_js
    guardada = lambda: json.loads((d / "coleccion.json").read_text("utf-8"))["coleccion"]

    def esperar(condicion, que):
        limite = time.time() + 20
        while time.time() < limite:
            if condicion():
                return
            time.sleep(0.1)
        raise AssertionError(f"{que}; estado: {js('document.getElementById(`estado`)?.textContent')}")

    estado = lambda texto: lambda: texto in (js("document.getElementById('estado')?.textContent") or "")
    esperar(estado("5 cartas, 2 distintas."), "no cargó la colección")
    esperar(lambda: js("!document.getElementById('restaurar').disabled"), "no activó los botones")
    assert js("[...document.querySelectorAll('#faltan strong')].map(e => e.textContent).join()") == "Night Stretcher"

    js("{ const i = document.querySelector('#resultado input'); i.value = 9; i.onchange(); }")
    esperar(lambda: 9 in [c["cantidad"] for c in guardada()], "no guardó la cantidad")

    js("[...document.querySelectorAll('#resultado article')].find(a => a.textContent.includes('Judge')).querySelector('button').click()")
    ficha = js("document.getElementById('ficha').textContent")
    assert "Juez" in ficha and "Energía [Oscura]" in ficha and "Draw 2 cards" not in ficha, ficha
    # Separador a mano y automático
    mover = lambda v: js("{ const s = document.querySelector('#ficha select'); s.value = '%s'; s.onchange(); }" % v)
    manual = lambda: json.loads((d / "coleccion.json").read_text("utf-8"))["manual"]
    mover("otros")
    esperar(lambda: manual() == {"judge": "otros"}, "no guardó el separador")
    assert js("document.querySelector('#otros article strong').textContent") == "Judge"
    mover("")
    esperar(lambda: manual() == {}, "no volvió al automático")
    js("document.getElementById('ficha').close()")
    js("{ const b = document.getElementById('buscar'); b.value = 'juez'; b.oninput(); }")
    assert js("document.querySelectorAll('article:not([hidden])').length") == 1, "no busca en español"
    js("{ const b = document.getElementById('buscar'); b.value = 'zzz'; b.oninput(); }")
    assert "Ninguna" in js("document.getElementById('nada').textContent")
    js("{ const b = document.getElementById('buscar'); b.value = ''; b.oninput(); }")

    # Inglés y vuelta
    js("document.getElementById('idioma').click()")
    assert "2 different" in js("document.getElementById('estado').textContent")
    assert "Attacking Pokémon" in js("document.getElementById('separadores').textContent")
    js("[...document.querySelectorAll('#resultado article')].find(a => a.textContent.includes('Judge')).querySelector('button').click()")
    assert "Draw 2 cards" in js("document.getElementById('ficha').textContent")
    js("document.getElementById('ficha').close()")
    esperar(lambda: json.loads((d / "ajustes.json").read_text("utf-8")) == {"idioma": "en"}, "no recordó el idioma")
    js("document.getElementById('idioma').click()")

    # Listas en español
    js('''window.ponerImagen = () => {};
      const EN = { id: 'me01-114', category: 'Trainer', name: "Boss's Orders", effect: "Switch in 1 of your opponent's Benched Pokémon." };
      const ES = { ...EN, name: 'Órdenes de Jefes', effect: 'Cambia 1 Pokémon.' };
      window.json = async u => { u = decodeURIComponent(u);
        if (u.endsWith('/en/cards/me01-114')) return EN;
        if (u.endsWith('/es/cards/me01-114')) return ES;
        if (u.endsWith('/es/sets/me01')) return { cards: [{ id: 'me01-114', localId: '114', name: ES.name }] };
        if (u.includes('/en/sets?') && u.endsWith(':MEG')) return [{ id: 'me01' }];
        if (u.includes('/en/cards?') && u.endsWith(":Boss's Orders")) return [{ id: 'me01-114', localId: '114' }];
        return []; };
      window.anade = t => { document.getElementById('lista').value = t; document.getElementById('formulario').requestSubmit(); }''')
    js("anade('2 Órdenes de Jefes MEG 114')")
    jefes = lambda: [(c["nombre"], c["cantidad"]) for c in guardada() if c["set"] == "MEG"]
    esperar(lambda: jefes() == [("Boss's Orders", 2)], "no reconoció la carta en español")
    esperar(lambda: "Cambia 1 Pokémon." in (d / "cartas.json").read_text("utf-8"), "no guardó la traducción")
    esperar(lambda: js("!document.getElementById('restaurar').disabled"), "no reactivó los botones")
    js("anade('1 Órdenes de Jefes MEG 114')")
    esperar(lambda: jefes() == [("Boss's Orders", 3)], "duplicó la carta en español")
    esperar(lambda: js("!document.getElementById('restaurar').disabled"), "no reactivó los botones")

    # Restaurar, con la búsqueda detenida a la mitad
    antes = guardada()
    js("window.confirm = () => true; window.original = conCache;"
       "window.conCache = async c => { await new Promise(r => window.seguir = r); return original(c); };"
       f"pywebview.api.abrir_respaldo = async () => {json.dumps(json.dumps({'coleccion': [carta('Switch', 4)], 'manual': {}}))};"
       "document.getElementById('restaurar').click();")
    esperar(lambda: js("!!window.seguir"), "no empezó a restaurar")
    assert js("document.querySelectorAll('#resultado input, #resultado select').length") == 0, "se puede editar a media restauración"
    assert guardada() == antes
    js("seguir()")
    esperar(lambda: guardada() == [carta("Switch", 4)], "no guardó lo restaurado")
    esperar(estado("4 cartas, 1 distintas."), "no mostró lo restaurado")

    js("window.conCache = original; pywebview.api.abrir_respaldo = async () => '{}';")
    esperar(lambda: js("!document.getElementById('restaurar').disabled"), "no reactivó los botones")
    js("document.getElementById('restaurar').click()")
    esperar(estado("No pude restaurar"), "aceptó un respaldo malo")
    assert guardada() == [carta("Switch", 4)]

    js("document.getElementById('vaciar').click()")
    esperar(lambda: guardada() == [], "no vació la lista")
    copia = max((d / "copias").glob("*-*-*-*.json"))
    assert json.loads(copia.read_text("utf-8"))["coleccion"] == [carta("Switch", 4)], "vació sin copia"

    (d / "coleccion.json").write_text("dañado", "utf-8")
    js("location.reload()")
    esperar(estado("No pude leer tu colección"), "no avisó del archivo dañado")
    assert js("document.querySelector('#formulario button').disabled"), "Añadir pisaría el archivo dañado"
    assert (d / "coleccion.json").read_text("utf-8") == "dañado"


with tempfile.TemporaryDirectory() as t:
    d, fallos = Path(t), ["la ventana se cerró antes de terminar"]
    entrenador = {"supertype": "Trainer", "rules": ["Draw 2 cards."]}
    juez = entrenador | {"es": {"name": "Juez", "rules": ["Une 1 Energía {D}."]}}
    datos = {
        "coleccion": {"coleccion": [carta("Ultra Ball", 3), carta("Judge", 2)], "manual": {}},
        "ajustes": {"idioma": "es"},
        "cartas": {"cartas": {f"{n}||": entrenador for n in ("ultra ball", "switch")} | {"judge||": juez}, "padre": {}},
        "uso": {"fecha": time.time() * 1000, "torneos": 1, "listas": 100, "cartas": {
            "ultra ball": uso("Ultra Ball", 90), "night stretcher": uso("Night Stretcher", 80), "psychic energy": uso("Psychic Energy", 70), "potion": uso("Potion", 5)}},
    }
    for nombre, dato in datos.items():
        (d / f"{nombre}.json").write_text(json.dumps(dato), "utf-8")
    ventana = webview.create_window("Prueba de Staples TCG", servidor(d), js_api=Api(d), hidden=True)

    def correr():
        try:
            probar(ventana, d)
            fallos.clear()
        except BaseException:
            fallos[:] = [traceback.format_exc()]
        finally:
            ventana.destroy()

    webview.start(correr)
if fallos:
    sys.exit(fallos[0])
print("ok")
