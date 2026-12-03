# Ziel: Schuppen-Ordnungs-Bot funktionsfähig machen – Tests laufen, toter Code entfernt/integriert, JSON-Ausgabe robust

- [x] Tests reparieren: tests.py vollständig,_asserts für neuer_tag + MetallSortierer laufen durch
- [ ] validiere_dateipfad in neuer_tag einbauen (Konfig-Pfad prüfen) oder als toten Code kennzeichnen
- [ ] MetallSortierer.sortieren aus neuer_tag aufrufbar machen (neue Aktion "schrott_sortieren")
- [ ] JSON-Sicherheit: _json_sicher bei aller Rückgabe nutzen, abgeschnittene Strings vermeiden
- [ ] Edge-Cases: leere Eingaben, Limits, Kakerlaken-Level 0/10, fehlende Keys abfangen

## Bauplan
werkzeug.py: neuer_tag(daten: dict) -> dict, Einstiegspunkt (wird morgens aufgerufen)
werkzeug.py: validiere_dateipfad(pfad: str, basis_verzeichnis: str) -> str, Pfad-Sicherheit, gerufen von neuer_tag bei Konfig-Laden
werkzeug.py: _json_sicher(obj: Any) -> Any, rekursiver JSON-Safe-Helper, gerufen von MetallSortierer.sortieren, neuer_tag
werkzeug.py: MetallSortierer._rate_metall_typ(self, teil: Dict) -> str, Heuristik für Metalltyp, gerufen von sortieren
werkzeug.py: MetallSortierer._kategorie_fuer_typ(self, typ: str) -> str, Kategorie-Zuordnung, gerufen von sortieren
werkzeug.py: MetallSortierer.sortieren(self, teile: List[Dict]) -> Dict, Hauptsortierung, gerufen von neuer_tag bei Aktion schrott_sortieren
tests.py: test_neuer_tag(), test_metall_sortierer(), main-block mit print("tests ok")