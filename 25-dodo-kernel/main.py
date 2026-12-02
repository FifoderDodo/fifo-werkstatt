"""Dodo-Kernel v0 – REPL mit 5 Basisbefehlen."""
import sys


PROMPT = "dodo> "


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
    return 1  # Signal zum Beenden


def cmd_version(_args: list[str]) -> int:
    """Zeigt Kernel-Version."""
    print("Dodo-Kernel 0.0.1 (Vorschritt)")
    return 0


def cmd_status(_args: list[str]) -> int:
    """Zeigt Kernel-Status (Uptime, Befehle)."""
    print("Status: läuft, 5 Befehle geladen, Speicher: OK")
    return 0


def cmd_echo(args: list[str]) -> int:
    """Gibt Argumente zurück: echo <text>."""
    print(" ".join(args))
    return 0


BUILTINS: dict[str, callable] = {
    "help": cmd_help,
    "exit": cmd_exit,
    "version": cmd_version,
    "status": cmd_status,
    "echo": cmd_echo,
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