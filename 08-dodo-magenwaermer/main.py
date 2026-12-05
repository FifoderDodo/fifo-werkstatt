import random
import time
import sys

USE_ANSI = sys.stdout.isatty()
MAX_EINGABEN = 20


def pause(sekunden: float) -> None:
    """Macht eine Pause, im Nicht-TTY-Modus fast verzögerungsfrei."""
    if USE_ANSI:
        time.sleep(sekunden)
    else:
        time.sleep(min(sekunden, 0.02))


def satte_pruefung(wert: int) -> bool:
    """Prüft, ob der Magen leerer als 20 % ist."""
    return wert < 20


def clear_screen(schritt: int = None) -> None:
    """Löscht Terminal bei TTY oder druckt Trennzeile."""
    if USE_ANSI:
        sys.stdout.write("\033[2J\033[H")
        sys.stdout.flush()
    else:
        if schritt is not None:
            print(f"\n--- Schritt {schritt} ---")
        else:
                print()


def ease_out_cubic(t: float) -> float:
    """Kubisches Auslaufen: t in [0,1] -> weicher Stopp."""
    return 1 - pow(1 - t, 3)


def ease_in_out_quad(t: float) -> float:
    """Quadratisches Ein/Aus: sanftes Anfahren und Abbremsen."""
    return 2 * t * t if t < 0.5 else 1 - pow(-2 * t + 2, 2) / 2


def interpolate_color(ratio: float) -> str:
    """Interpoliert RGB-Farbe von Rot (0) über Orange/Gelb nach Grün (1). Gibt ANSI Escape zurück.
    
    Farbstützpunkte: Rot (Hue 0) -> Gelb (Hue 60) -> Grün (Hue 120).
    Nutzt vereinfachte HSV->RGB Konvertierung mit S=1, V=0.9 für Lesbarkeit.
    """
    hue = ratio * 120  # 0 bis 120 Grad
    c = 1.0
    x = c * (1 - abs((hue / 60) % 2 - 1))
    m = 0.0
    if hue < 60:
        r, g, b = c, x, 0
    else:
        r, g, b = x, c, 0
    r = int((r + m) * 230)
    g = int((g + m) * 230)
    b = int((b + m) * 230)
    return f"\033[38;2;{r};{g};{b}m"


def draw_feder(saettigung: int, schritt: int) -> str:
    """Zeichnet eine kleine leuchtende Feder als Sättigungs‑Indikator.
    
    Farbe: Grün(>75) -> Gelb(>45) -> Orange(>20) -> Rot(>5) -> Grau(<=5).
    Nutzt Bézier‑Easing für Pulsieren (Skalierung), horizontales Wackeln und Neigungs‑Charakter.
    """
    if USE_ANSI:
        farbe = interpolate_color(saettigung / 100.0)
        reset = "\033[0m"
        if saettigung > 75:
            base_char = "❈"
            bend_chars = ["❈", "✦", "✧"]
        elif saettigung > 45:
            base_char = "✦"
            bend_chars = ["✦", "✧", "❈"]
        elif saettigung > 20:
            base_char = "✧"
            bend_chars = ["✧", "❈", "✦"]
        elif saettigung > 5:
            base_char = "✦"
            bend_chars = ["✦", "·", "·"]
        else:
            base_char = "·"
            bend_chars = ["·", " ", " "]
        cycle_puls = (schritt * 0.07) % 1.0
        cycle_wackel = (schritt * 0.13) % 1.0
        cycle_bend = (schritt * 0.11) % 1.0
        p = ease_in_out_quad(cycle_puls)
        scale = 1 + 0.5 * p
        show_double = scale > 1.25
        wackel_amp = 1.0 if saettigung < 20 else (0.3 if saettigung < 50 else 0.0)
        w = ease_out_cubic(cycle_wackel) * wackel_amp
        wackel_str = " " if w > 0.5 else ""
        b = ease_in_out_quad(cycle_bend)
        bend_idx = int(b * (len(bend_chars) - 1))
        char = bend_chars[bend_idx]
        if show_double and saettigung > 5:
            return f"{wackel_str}{farbe}{char}{char}{reset}"
        return f"{wackel_str}{farbe}{char}{reset}"
    else:
        if saettigung > 75:
            return ">"
        if saettigung > 45:
            return "-~"
        if saettigung > 20:
            return "~"
        if saettigung > 5:
            return "!"
        return "."


def draw_bar(wert: int, breite: int = 24, waerme: int = 0) -> str:
    """Baut einen farbigen Balken für die Sättigung mit sanftem Farbverlauf.
    
    Jedes Zeichen wird einzeln per interpolate_color gefärbt,
    sodass ein kontinuierlicher Rot->Gelb->Grün Übergang entsteht.
    """
    voll = int((wert / 100) * breite)
    leer = breite - voll
    if USE_ANSI:
        rand = "\033[93m" if waerme > 0 else "\033[0m"
        reset = "\033[0m"
        bar_parts = []
        for i in range(breite):
            ratio = (i + 0.5) / breite
            if i < voll:
                farbe = interpolate_color(ratio)
                bar_parts.append(f"{farbe}█{reset}")
            else:
                bar_parts.append(f"{reset}░{reset}")
        return f"{rand}[{reset}{''.join(bar_parts)}{rand}]{reset} {wert:3d}%"
    return f"[{'#' * voll}{'.' * leer}] {wert:3d}%"


def draw_waerme_bar(waerme: int, max_waerme: int = 10, breite: int = 12) -> str:
    """Visualisiert den Wärme‑Level als kleinen Balken."""
    if max_waerme <= 0:
        return ""
    voll = int((waerme / max_waerme) * breite)
    leer = breite - voll
    if USE_ANSI:
        farbe = "\033[93m"
        reset = "\033[0m"
        return f"{farbe}[{'█' * voll}{'░' * leer}]{reset} {waerme}/{max_waerme}"
    return f"[{'#' * voll}{'.' * leer}] {waerme}/{max_waerme}"


def draw_shadow_layer(wert: int, schritt: int, offset_x: int = 2, offset_y: int = 1) -> list:
    """Erzeugt Schatten-Layer für den Magen als Liste von Zeilen (Prototyp).
    
    Zeichnet eine stark abgedunkelte, leicht versetzte Silhouette des Magens.
    Nutzt ANSI dim (\033[2m) und dunkles Grau für subtilen Tiefeneindruck.
    Kontrast angehoben: leicht bläulicher Schatten (kühler Ton) für mehr Tiefe,
    Helligkeit auf 85/85/100 für bessere Sichtbarkeit gegen dunkle Hintergründe.
    Gibt Liste von Strings zurück – eine pro Zeile des Schattens.
    """
    if not USE_ANSI:
        return []
    
    dim = "\033[2m"
    # Kühlerer Schatten-Ton (leicht bläulich) für mehr Tiefenwirkung
    shadow_color = "\033[38;2;85;85;110m"
    reset = "\033[0m"
    shadow_char = "░"
    
    def welle(row: int) -> str:
        chars = ["~", "-", "_"]
        idx = (row + schritt) % len(chars)
        return chars[idx]
    
    lines = []
    # Header-Schatten
    lines.append(" " * offset_x + dim + shadow_color + " " * 3 + shadow_char * 3 + " " * 3 + reset)
    # Dampf-Schatten (einfach)
    lines.append(" " * offset_x + dim + shadow_color + " " * 3 + shadow_char + " " + shadow_char + " " * 3 + reset)
    # Drei Körper-Zeilen mit leichter Wellenform
    for row in range(3):
        wave = welle(row)
        lines.append(" " * offset_x + dim + shadow_color + f"({wave * 6})" + reset)
    # Boden-Schatten
    lines.append(" " * offset_x + dim + shadow_color + " \_____/ " + reset)
    return lines


def draw_magen(saettigung: int, waerme: int, schritt: int) -> list:
    """Zeichnet den kompletten Magen: Schatten + Hauptkörper + Infos.
    
    Gibt Liste von Zeilen zurück, die direkt geprinted werden können.
    """
    lines = []
    
    # Schatten-Layer holen
    shadow_lines = draw_shadow_layer(saettigung, schritt)
    
    # Feder-Indikator
    feder = draw_feder(saettigung, schritt)
    
    # Haupt-Magen zeilenweise bauen
    # Zeile 0: Header mit Feder
    if USE_ANSI:
        header_color = interpolate_color(saettigung / 100.0)
        reset = "\033[0m"
        lines.append(f"{header_color}   ╭{'─' * 6}╮   {feder}{reset}")
    else:
        lines.append(f"   +{'=' * 6}+   {feder}")
    
    # Zeile 1: Dampf / oberer Rand
    if waerme > 3:
        dampf_str = " ∼ ∼ ∼ " if schritt % 2 == 0 else " ∿ ∿ ∿ "
    elif waerme > 0:
        dampf_str = "  ~ ~  " if schritt % 2 == 0 else "  ∼ ∼  "
    else:
        dampf_str = "        "
    if USE_ANSI:
        lines.append(f"{header_color}  |{dampf_str}|{reset}")
    else:
        lines.append(f"  |{dampf_str}|")
    
    # Zeilen 2-4: Magenkörper mit Füllstand
    fuell_hoehe = 0 if saettigung <= 0 else max(1, int((saettigung / 100) * 3))
    for row in range(3):
        if USE_ANSI:
            farbe = interpolate_color(saettigung / 100.0)
            reset = "\033[0m"
            if row < (3 - fuell_hoehe):
                # Leerer Teil
                inhalt = " " * 6
            else:
                # Gefüllter Teil mit Wellen
                wave_chars = ["≈", "∼", "~", "─"]
                wave = wave_chars[(row + schritt) % len(wave_chars)]
                inhalt = wave * 6
            lines.append(f"{farbe}  |{inhalt}|{reset}")
        else:
            if row < (3 - fuell_hoehe):
                inhalt = " " * 6
            else:
                inhalt = "~" * 6
            lines.append(f"  |{inhalt}|")
    
    # Zeile 5: Boden
    if USE_ANSI:
        lines.append(f"{farbe}  \_____/{reset}")
    else:
        lines.append(f"  \_____/")
    
    return schatten_mischen(lines, shadow_lines)


def schatten_mischen(magen_lines: list, shadow_lines: list) -> list:
    """Mischt den Schatten-Layer sichtbar hinter die Magen-Zeilen."""
    if not shadow_lines:
        return list(magen_lines)

    def parse_zeile(zeile: str) -> list:
        """Zerlegt eine Zeile in (sichtbares_zeichen, aktueller_ansi_stil)."""
        zellen = []
        stil = ""
        i = 0
        n = len(zeile)
        while i < n:
            if zeile[i] == "\033" and i + 1 < n and zeile[i + 1] == "[":
                ende = zeile.find("m", i + 2)
                if ende != -1:
                    seq = zeile[i : ende + 1]
                    stil = "" if seq == "\033[0m" else stil + seq
                    i = ende + 1
                    continue
            zellen.append((zeile[i], stil))
            i += 1
        return zellen

    ergebnis = []
    gesamt = max(len(magen_lines), len(shadow_lines))
    for idx in range(gesamt):
        m_zellen = parse_zeile(magen_lines[idx]) if idx < len(magen_lines) else []
        s_zellen = parse_zeile(shadow_lines[idx]) if idx < len(shadow_lines) else []
        breite = max(len(m_zellen), len(s_zellen))
        teile = []
        akt_stil = ""
        for col in range(breite):
            m_ch, m_st = m_zellen[col] if col < len(m_zellen) else (" ", "")
            s_ch, s_st = s_zellen[col] if col < len(s_zellen) else (" ", "")
            if m_ch != " ":
                ch, st = m_ch, m_st
            else:
                ch, st = s_ch, s_st
            if st != akt_stil:
                if akt_stil:
                    teile.append("\033[0m")
                if st:
                    teile.append(st)
                akt_stil = st
            teile.append(ch)
        if akt_stil:
            teile.append("\033[0m")
        ergebnis.append("".join(teile))
    return ergebnis


def piep_und_knurr(saettigung: int, schritt: int) -> str:
    """Erzeugt bei Hunger (<20 %) eine wackelnde Piep- und Knurr-Warnung."""
    if not satte_pruefung(saettigung):
        return ""
    versatz = (2 - (schritt % 3)) if saettigung < 10 else (schritt % 2)
    einzug = " " * versatz
    if USE_ANSI:
        return f"{einzug}\033[91m⚠ [PIEP!] Magen knurrt laut!\033[0m"
    return f"{einzug}!! [PIEP!] Magen knurrt laut!"


def hunger_trend(verlauf: list) -> str:
    """Fasst den Sättigungs-Verlauf als kurzen Trend-Text zusammen."""
    if len(verlauf) < 2:
        return "Trend: Noch keine Veränderung im Verlauf."
    start = verlauf[0]
    ende = verlauf[-1]
    diff = ende - start
    if diff > 0:
        return f"Trend: Satter geworden (+{diff}% von {start}% auf {ende}%)."
    if diff < 0:
        return f"Trend: Hungriger geworden ({diff}% von {start}% auf {ende}%)."
    return f"Trend: Sättigung unverändert ({ende}%)."


def main() -> None:
    """Hauptschleife: Dodo-Magenwärmer Interaktion."""
    saettigung = 50
    waerme = 0
    schritt = 0
    eingaben = 0
    verlauf = [saettigung]
    
    print("🦤 Dodo-Magenwärmer v2.0 — Schritt 59/61")
    print("Dein Dodo-Magen knurrt. Füttere ihn, bevor er piept!")
    print("Befehle: [f]ressen  [w]asser  [Enter]warten  [q]uit\n")
    
    while eingaben < MAX_EINGABEN:
        clear_screen(schritt if not USE_ANSI else None)
        
        # Magen zeichnen
        magen_lines = draw_magen(saettigung, waerme, schritt)
        for line in magen_lines:
            print(line)
        
        # Balken
        print(draw_bar(saettigung, waerme=waerme))
        if waerme > 0:
            print(draw_waerme_bar(waerme))
        
        # Status-Zeile
        print(f"Sättigung: {saettigung}% | Wärme: {waerme}/10 | Schritt: {schritt}")
        
        # Warnung bei niedriger Sättigung
        knurr_text = piep_und_knurr(saettigung, schritt)
        if knurr_text:
            print(knurr_text)
        
        print("[f]ressen [w]asser [Enter]warten [q]uit")
        
        try:
            eingabe = input("> ").strip().lower()
        except EOFError:
            print("\nKeine Eingabe mehr – Dodo schläft ein. Gute Nacht! 🦤")
            break
        
        if eingabe == "q":
            print("Dodo watschelt davon. Tschüss! 🦤")
            break
        elif eingabe == "f":
            # Fressen: Sättigung +15-25, Wärme +1-2
            gewinn = random.randint(15, 25)
            saettigung = min(100, saettigung + gewinn)
            waerme = min(10, waerme + random.randint(1, 2))
            print(f"Mampf! +{gewinn}% Sättigung.")
        elif eingabe == "w":
            # Wasser: Sättigung +5-10, Wärme -1 (kühlt)
            gewinn = random.randint(5, 10)
            saettigung = min(100, saettigung + gewinn)
            waerme = max(0, waerme - 1)
            print(f"Schluck! +{gewinn}% Sättigung, Wärme etwas gesunken.")
        elif eingabe == "":
            # Warten: Sättigung -3-8, Wärme -1
            verlust = random.randint(3, 8)
            saettigung = max(0, saettigung - verlust)
            waerme = max(0, waerme - 1)
            print(f"Der Magen knurrt... -{verlust}% Sättigung.")
        else:
            print("Unbekannte Eingabe, bitte f, w, <Enter> oder q.")
            continue
        
        # Nach jeder Aktion: Verlauf merken, Schritt erhöhen, Pause
        verlauf.append(saettigung)
        schritt += 1
        eingaben += 1
        pause(0.3)
    
    trend_text = hunger_trend(verlauf)
    if trend_text:
        print(trend_text)
    
    # Ende nach MAX_EINGABEN
    if eingaben >= MAX_EINGABEN:
        print(f"\n{MAX_EINGABEN} Aktionen erreicht. Dodo ist {'satt und glücklich' if saettigung > 50 else 'noch hungrig'}.")
        print("Bis zum nächsten Mal! 🦤")


if __name__ == "__main__":
    main()