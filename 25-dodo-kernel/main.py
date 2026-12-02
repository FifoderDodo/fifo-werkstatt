"""Dodo-Kernel v0 – REPL mit virtuellem Dateisystem (RAM)."""
import sys
import json
import os
from pathlib import Path


PROMPT = "dodo> "
FS_PATH = Path(__file__).with_name("fs.json")


class FSNode:
    """Knoten im virtuellen Dateibaum: Verzeichnis oder Datei."""

    def __init__(self, name: str, is_dir: bool, parent: "FSNode | None" = None):
        self.name = name
        self.is_dir = is_dir
        self.parent = parent
        self.children: dict[str, FSNode] = {} if is_dir else None
        self.content: str = "" if not is_dir else None

    def to_dict(self) -> dict:
        if self.is_dir:
            return {
                "name": self.name,
                "is_dir": True,
                "children": {k: v.to_dict() for k, v in self.children.items()},
            }
        return {
            "name": self.name,
            "is_dir": False,
            "content": self.content,
        }

    @classmethod
    def from_dict(cls, data: dict, parent: "FSNode | None" = None) -> "FSNode":
        node = cls(data["name"], data["is_dir"], parent)
        if node.is_dir:
            for name, child_data in data.get("children", {}).items():
                node.children[name] = cls.from_dict(child_data, node)
        else:
            node.content = data.get("content", "")
        return node


class VirtualFS:
    """Virtuelles Dateisystem im RAM mit JSON-Persistenz."""

    def __init__(self):
        self.root = FSNode("/", True)
        self.cwd = self.root
        self.load()

    def _resolve_path(self, path: str) -> tuple[FSNode | None, str]:
        """Löst Pfad auf: gibt (parent_node, name) zurück."""
        if path.startswith("/"):
            node = self.root
            parts = path.split("/")[1:]
        else:
            node = self.cwd
            parts = path.split("/")

        for part in parts[:-1]:
            if not node.is_dir or part not in node.children:
                return None, ""
            node = node.children[part]
        return node, parts[-1] if parts else ""

    def _get_node(self, path: str) -> FSNode | None:
        """Holt Knoten für Pfad (Datei oder Verzeichnis)."""
        if path == "/":
            return self.root
        if path.startswith("/"):
            node = self.root
            parts = path.split("/")[1:]
        else:
            node = self.cwd
            parts = path.split("/")
        for part in parts:
            if not node.is_dir or part not in node.children:
                return None
            node = node.children[part]
        return node

    def ls(self, path: str = "") -> list[str]:
        """Listet Inhalt eines Verzeichnisses."""
        node = self._get_node(path) if path else self.cwd
        if not node or not node.is_dir:
            return []
        return sorted(node.children.keys())

    def mkdir(self, path: str) -> bool:
        """Erstellt Verzeichnis (inkl. Eltern)."""
        if path.startswith("/"):
            node = self.root
            parts = path.split("/")[1:]
        else:
            node = self.cwd
            parts = path.split("/")
        for part in parts:
            if part not in node.children:
                if not node.is_dir:
                    return False
                node.children[part] = FSNode(part, True, node)
            node = node.children[part]
            if not node.is_dir:
                return False
        return True

    def write(self, path: str, content: str) -> bool:
        """Schreibt Datei (erstellt Elternverzeichnisse)."""
        parent, name = self._resolve_path(path)
        if not parent or not parent.is_dir:
            return False
        if name in parent.children and parent.children[name].is_dir:
            return False
        if name not in parent.children:
            parent.children[name] = FSNode(name, False, parent)
        parent.children[name].content = content
        return True

    def cat(self, path: str) -> str | None:
        """Liest Dateiinhalt."""
        node = self._get_node(path)
        if not node or node.is_dir:
            return None
        return node.content

    def rm(self, path: str) -> bool:
        """Löscht Datei oder leeres Verzeichnis."""
        parent, name = self._resolve_path(path)
        if not parent or not parent.is_dir or name not in parent.children:
            return False
        node = parent.children[name]
        if node.is_dir and node.children:
            return False  # nicht leer
        del parent.children[name]
        return True

    def save(self) -> None:
        """Speichert Dateibaum als JSON."""
        data = self.root.to_dict()
        with open(FS_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def load(self) -> None:
        """Lädt Dateibaum aus JSON."""
        if FS_PATH.exists():
            try:
                with open(FS_PATH, "r", encoding="utf-8") as f:
                    data = json.load(f)
                self.root = FSNode.from_dict(data)
                self.cwd = self.root
            except Exception:
                self.root = FSNode("/", True)
                self.cwd = self.root


FS = VirtualFS()


def read_line(prompt: str) -> str | None:
    """Liest eine Zeile, gibt None bei EOF (Strg+D / Strg+Z)."""
    try:
        return input(prompt)
    except EOFError:
        return None


def cmd_help(_args: list[str]) -> int:
    print("Verfügbare Befehle:")
    for name, func in sorted(BUILTINS.items()):
        doc = func.__doc__.strip() if func.__doc__ else "–"
        print(f"  {name:<12} – {doc}")
    return 0


def cmd_exit(_args: list[str]) -> int:
    print("Tschüss, Dodo!")
    FS.save()
    return 1  # Signal zum Beenden


def cmd_version(_args: list[str]) -> int:
    """Zeigt Kernel-Version."""
    print("Dodo-Kernel 0.0.1 (Vorschritt)")
    return 0


def cmd_status(_args: list[str]) -> int:
    """Zeigt Kernel-Status (Uptime, Befehle)."""
    cmd_count = len(BUILTINS)
    print(f"Status: läuft, {cmd_count} Befehle geladen, Speicher: OK")
    return 0


def cmd_echo(args: list[str]) -> int:
    """Gibt Argumente zurück: echo <text>."""
    print(" ".join(args))
    return 0


def cmd_ls(args: list[str]) -> int:
    """Listet Verzeichnisinhalt: ls [pfad]."""
    path = args[0] if args else ""
    items = FS.ls(path)
    for item in items:
        node = FS._get_node(f"{path}/{item}" if path else item)
        suffix = "/" if node and node.is_dir else ""
        print(f"{item}{suffix}")
    return 0


def cmd_mkdir(args: list[str]) -> int:
    """Erstellt Verzeichnis: mkdir <pfad>."""
    if not args:
        print("Fehler: Pfad fehlt.")
        return 0
    if FS.mkdir(args[0]):
        FS.save()
    else:
        print(f"Fehler: Konnte '{args[0]}' nicht erstellen.")
    return 0


def cmd_write(args: list[str]) -> int:
    """Schreibt Datei: write <pfad> <inhalt...>."""
    if len(args) < 2:
        print("Fehler: write <pfad> <inhalt>")
        return 0
    path, content = args[0], " ".join(args[1:])
    if FS.write(path, content):
        FS.save()
    else:
        print(f"Fehler: Konnte '{path}' nicht schreiben.")
    return 0


def cmd_cat(args: list[str]) -> int:
    """Zeigt Dateiinhalt: cat <pfad>."""
    if not args:
        print("Fehler: Pfad fehlt.")
        return 0
    content = FS.cat(args[0])
    if content is None:
        print(f"Fehler: '{args[0]}' nicht gefunden oder Verzeichnis.")
    else:
        print(content)
    return 0


def cmd_rm(args: list[str]) -> int:
    """Löscht Datei oder leeres Verzeichnis: rm <pfad>."""
    if not args:
        print("Fehler: Pfad fehlt.")
        return 0
    if FS.rm(args[0]):
        FS.save()
    else:
        print(f"Fehler: Konnte '{args[0]}' nicht löschen (nicht gefunden / nicht leer).")
    return 0


BUILTINS: dict[str, callable] = {
    "help": cmd_help,
    "exit": cmd_exit,
    "version": cmd_version,
    "status": cmd_status,
    "echo": cmd_echo,
    "ls": cmd_ls,
    "mkdir": cmd_mkdir,
    "write": cmd_write,
    "cat": cmd_cat,
    "rm": cmd_rm,
}


def dispatch(line: str) -> int:
    """Parst und führt einen Befehl aus. Gibt 0 für weiter, 1 für Ende."""
    parts = line.strip().split()
    if not parts:
        return 0
    name, *args = parts
    func = BUILTINS.get(name)
    if func is None:
        print(f"Unbekannter Befehl: {name}. Tippe 'help'.")
        return 0
    return func(args)


def repl() -> None:
    """Haupt-REPL-Schleife."""
    print("Dodo-Kernel 0.0.1 – tippe 'help' für Befehle.")
    while True:
        line = read_line(PROMPT)
        if line is None:
            print()  # neue Zeile nach EOF
            break
        if dispatch(line) == 1:
            break


def main() -> None:
    repl()


if __name__ == "__main__":
    main()