"""Uso: python empaquetar/probar.py PROGRAMA. Abre la app empaquetada y comprueba que guarda una colección."""
import json, os, subprocess, sys, tempfile, time
from pathlib import Path

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as t:
    datos = Path(t) / "staples-tcg"
    datos.mkdir()
    energia = {"cantidad": 3, "nombre": "Fire Energy", "set": "", "numero": ""}
    (datos / "coleccion.json").write_text(json.dumps({"coleccion": [energia], "manual": {}}), "utf-8")
    app = subprocess.Popen([sys.argv[1]], env=os.environ | {"APPDATA": t})
    try:
        limite = time.time() + 90
        while not list(datos.glob("copias/*.json")):
            if app.poll() is not None or time.time() > limite:
                sys.exit(f"la app no guardó la colección (código de salida: {app.poll()})")
            time.sleep(0.5)
    finally:
        app.terminate()
print("ok")
