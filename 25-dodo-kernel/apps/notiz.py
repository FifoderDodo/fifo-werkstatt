"""Notiz-App – speichert kurze Notizen im virtuellen Dateisystem."""
from main import FS, register_command


def cmd_notiz(args: list[str]) -> int:
    """Verwaltet Notizen: notiz list | add <text> | show <name> | rm <name>."""
    if not args:
        print("Usage: notiz list | add <text> | show <name> | rm <name>")
        return 0
    sub = args[0]
    if sub == "list":
        items = FS.ls("/notizen")
        for item in items:
            print(f"  {item}")
        return 0
    if sub == "add":
        if len(args) < 2:
            print("Fehler: notiz add <text>")
            return 0
        # sicherstellen, dass Verzeichnis existiert
        FS.mkdir("/notizen")
        name = f"notiz_{len(FS.ls('/notizen')) + 1}.txt"
        content = " ".join(args[1:])
        FS.write(f"/notizen/{name}", content)
        FS.save()
        print(f"Notiz '{name}' gespeichert.")
        return 0
    if sub == "show":
        if len(args) < 2:
            print("Fehler: notiz show <name>")
            return 0
        content = FS.cat(f"/notizen/{args[1]}")
        if content is None:
            print(f"Fehler: Notiz '{args[1]}' nicht gefunden.")
        else:
            print(content)
        return 0
    if sub == "rm":
        if len(args) < 2:
            print("Fehler: notiz rm <name>")
            return 0
        if FS.rm(f"/notizen/{args[1]}"):
            FS.save()
            print("Gelöscht.")
        else:
            print(f"Fehler: Konnte '{args[1]}' nicht löschen.")
        return 0
    print(f"Unbekannter Unterbefehl: {sub}")
    return 0


# Registrierung beim Import
register_command("notiz", cmd_notiz)