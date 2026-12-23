# python test_main.py
import datetime, os, subprocess, sys, tempfile
from pathlib import Path
from main import Api, bloquear, imagen

with tempfile.TemporaryDirectory() as d:
    d = Path(d) / "datos"
    api = Api(d)
    assert api.leer("coleccion") is None
    api.escribir("coleccion", "año 1")
    (d / "copias/2020-01-01.json").write_text("vieja")
    for i in range(1, 31):
        (d / f"copias/2021-01-{i:02}.json").write_text("vieja")
    api.escribir("coleccion", "2")
    api.escribir("coleccion", "3")
    assert api.leer("coleccion") == "3"
    copias = sorted((d / "copias").iterdir())
    assert len(copias) == 30 and copias[-1].name == f"{datetime.date.today()}.json"
    assert copias[-1].read_text("utf-8") == "año 1", "la copia del día es la primera, no se pisa"
    try: api.leer("../otro")
    except ValueError: pass
    else: raise AssertionError("aceptó un nombre ajeno")

    (d / "imagenes").mkdir()
    url = "https://images.pokemontcg.io/x.png"
    guardada = d / "imagenes" / __import__("hashlib").sha256(url.encode()).hexdigest()
    guardada.write_bytes(b"png")
    assert imagen(d, [url]) == guardada, "la guardada se usa sin red"
    assert imagen(d, []) is None and imagen(d, ["https://ejemplo.com/a.png"]) is None and imagen(d, ["file:///etc/passwd"]) is None

    primera = bloquear(d)
    assert primera and bloquear(d) is None, "se abrió dos veces"
    primera.close()
    segunda = bloquear(d)
    assert segunda, "el bloqueo no se soltó"
    segunda.close()

    ruta = lambda env: subprocess.check_output([sys.executable, "-c", "import main; print(main.CARPETA)"], env=env, text=True, cwd=Path(__file__).parent).strip()
    sin = {k: v for k, v in os.environ.items() if k != "APPDATA"}
    assert ruta(sin) == str(Path.home() / ".local/share/staples-tcg")
    assert ruta(sin | {"APPDATA": str(d)}) == str(d / "staples-tcg")
print("ok")
