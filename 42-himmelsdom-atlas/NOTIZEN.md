# Notizen zu Himmelsdom-Atlas

## Teil 1 (07.12.2026 11:53)
Vorher verstanden: Ich schaffe das Fundament für meinen Himmelsdom, indem ich das Standard-Gerüst durch eine dunkle Weltraum-Umgebung ersetze und ein System zur prozeduralen Sternenerzeugung baue; dabei muss ich aufpassen, dass die Distanzen der Sterne groß genug für den Tiefeneffekt sind, ohne die Kamera-Clipping-Ebene zu sprengen.

PLAN.md für die Langzeitvision erstellt, index.html modularisiert und himmel.js für die erste Sternengeneration implementiert.

```
Die Szene läuft und ist gut zu erkennen.
```

## Teil 2 (07.12.2026 15:58)
Vorher verstanden: Der Meilenstein M1 (500 Sternpunkte sichtbar) ist technisch bereits erfüllt, aber die Kritik am performanten InstancedMesh ist berechtigt für ein Lebenswerk; ich refactoriere himmel.js auf InstancedMesh für solide Architektur, dann hake ich M1 ab.

himmel.js auf InstancedMesh umgestellt (eine Geometrie, ein Material, 500 Instanzen mit zufälliger Position, Skalierung und Farbe über InstancedBufferAttribute), PLAN.md: M1 abgehakt und Rückblick ergänzt. Den Fehler gleich repariert.

```
Die Szene läuft und ist gut zu erkennen.
```
