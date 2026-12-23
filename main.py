import datetime, hashlib, os, shutil, tempfile, urllib.request
from pathlib import Path
from urllib.parse import urlsplit
import bottle, webview

# Windows: %APPDATA%\staples-tcg. Linux: ~/.local/share/staples-tcg.
CARPETA = Path(os.environ.get("APPDATA", Path.home() / ".local/share")) / "staples-tcg"
SITIOS = {"images.pokemontcg.io", "images.scrydex.com", "assets.tcgdex.net", "limitlesstcg.nyc3.cdn.digitaloceanspaces.com"}
VERSION = "1.5.0"  # La etiqueta vX.Y.Z tiene que coincidir.
TIPOS = ("Staples TCG (*.json)",)


class Api:
    """Lo que index.html llama con window.pywebview.api."""
    def __init__(self, carpeta=CARPETA):
        self._carpeta = carpeta

    def version(self):
        return VERSION

    def _ruta(self, nombre):
        if nombre not in ("coleccion", "uso", "cartas", "ajustes"):
            raise ValueError(nombre)
        return self._carpeta / f"{nombre}.json"

    def leer(self, nombre):
        ruta = self._ruta(nombre)
        return ruta.read_text("utf-8") if ruta.exists() else None

    def escribir(self, nombre, texto):
        ruta = self._ruta(nombre)
        copias = self._carpeta / "copias"
        copias.mkdir(parents=True, exist_ok=True)
        copia = copias / f"{datetime.date.today()}.json"
        if nombre == "coleccion" and ruta.exists() and not copia.exists():
            shutil.copy2(ruta, copia)
            for vieja in sorted(copias.glob("*.json"))[:-30]:
                vieja.unlink()
        # Escribir aparte y reemplazar evita archivos a medias.
        temporal = ruta.with_suffix(".tmp")
        with open(temporal, "w", encoding="utf-8") as f:
            f.write(texto)
            f.flush()
            os.fsync(f.fileno())
        temporal.replace(ruta)

    def copiar(self):
        copias = self._carpeta / "copias"
        copias.mkdir(parents=True, exist_ok=True)
        shutil.copy2(self._ruta("coleccion"), copias / f"{datetime.datetime.now():%Y-%m-%d-%H%M%S}.json")

    def exportar(self, texto):
        r = webview.windows[0].create_file_dialog(webview.FileDialog.SAVE, save_filename=f"staples-tcg-{datetime.date.today()}.json", file_types=TIPOS)
        if not r:
            return None
        ruta = Path(r if isinstance(r, str) else r[0])
        ruta.write_text(texto, "utf-8")
        return str(ruta)

    def abrir_respaldo(self):
        r = webview.windows[0].create_file_dialog(webview.FileDialog.OPEN, directory=str(self._carpeta / "copias"), file_types=TIPOS)
        return Path(r[0]).read_text("utf-8") if r else None


def bloquear(carpeta):
    """Evita abrir la app dos veces. Devuelve None si ya está abierta."""
    carpeta.mkdir(parents=True, exist_ok=True)
    archivo = open(carpeta / "abierta.lock", "w")
    try:
        if os.name == "nt":
            import msvcrt
            msvcrt.locking(archivo.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(archivo, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        archivo.close()
        return None
    return archivo


def imagen(carpeta, urls):
    """Descarga la imagen la primera vez y devuelve su ruta, o None."""
    if not urls or any(urlsplit(u).scheme != "https" or urlsplit(u).hostname not in SITIOS for u in urls):
        return None
    ruta = carpeta / "imagenes" / hashlib.sha256(urls[0].encode()).hexdigest()
    if ruta.exists():
        return ruta
    for url in urls:
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=20) as r:
                if not r.headers.get_content_type().startswith("image/"):
                    continue
                datos = r.read()
        except OSError:
            continue
        ruta.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=ruta.parent, suffix=".tmp", delete=False) as f:
            f.write(datos)
        os.replace(f.name, ruta)
        return ruta
    return None


def servidor(carpeta=CARPETA):
    app, aqui = bottle.Bottle(), Path(__file__).parent

    @app.get("/")
    @app.get("/<archivo:re:(clasificar|idiomas)[.]js>")
    def pagina(archivo="index.html"):
        return bottle.static_file(archivo, root=aqui)

    @app.get("/imagen")
    def ver_imagen():
        ruta = imagen(carpeta, bottle.request.query.getall("u"))
        return bottle.static_file(ruta.name, root=ruta.parent, mimetype="image/png") if ruta else bottle.HTTPError(404)

    return app


if __name__ == "__main__":
    bloqueo = bloquear(CARPETA)
    if bloqueo:
        webview.create_window("Staples TCG", servidor(), width=1280, height=860, min_size=(400, 500), js_api=Api())
    else:
        webview.create_window("Staples TCG", html="<p style='font: 18px system-ui; text-align: center'>Staples TCG ya está abierta.<br>Staples TCG is already open.</p>", width=460, height=160)
    webview.start()
