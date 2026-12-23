"""Uso: python empaquetar/version.py SALIDA. Escribe los datos de versión del .exe y comprueba la etiqueta."""
import os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
from main import VERSION

etiqueta = os.environ.get("GITHUB_REF", "")
if etiqueta.startswith("refs/tags/v") and etiqueta != f"refs/tags/v{VERSION}":
    sys.exit(f"{etiqueta} no coincide con VERSION = {VERSION} de main.py")
numeros = tuple(int(n) for n in VERSION.split(".")) + (0,)
textos = {
    "CompanyName": "ZimCs", "ProductName": "Staples TCG", "FileDescription": "Staples TCG", "OriginalFilename": "staples-tcg.exe",
    "LegalCopyright": "Copyright (C) 2026 ZimCs. GPL-3.0", "ProductVersion": VERSION, "FileVersion": VERSION,
}
campos = ", ".join(f"StringStruct({k!r}, {v!r})" for k, v in textos.items())
Path(sys.argv[1]).write_text(f"""VSVersionInfo(
  ffi=FixedFileInfo(filevers={numeros}, prodvers={numeros}),
  kids=[StringFileInfo([StringTable('040904B0', [{campos}])]), VarFileInfo([VarStruct('Translation', [1033, 1200])])],
)
""", "utf-8")
