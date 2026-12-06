# Deutsch · KeyTatou Studio

> Nutze $keytatou für „Jörg“ ohne Nummer. Ich möchte zwei Fangzähne über dem Ringloch und einen weißen Schriftzug auf rotem Samt. Gib mir das Projekt für die Rückseite.

**[Studio auf Deutsch öffnen](https://firasenax.github.io/keytatou/?lang=de)**

## Bildwerkzeug wählen

In Claude bitte um den Skill KeyTatou. In Claude Code starte mit `/keytatou`, in Codex mit `$keytatou`. Prüfe für ein neues Motiv, ob der Chat Bilddateien erzeugen kann. Nutze bei Referenzbildern ein Werkzeug mit Bildbearbeitung. Ohne Generator liefere einen Katalogentwurf und einen separaten Bildauftrag für GPT Image, Gemini mit Bilderzeugung oder ein vergleichbares Werkzeug. Im Studio findest du ihn unter **Mit KI gestalten → Bildmodell**. Den Dienst wählt die Person selbst. Kopiere für den Hintergrund keine Namen aus den Einstellungen. Prüfe den Freitext vor dem Teilen. Erläutere, wie das Bild entstanden ist. [Bildwerkzeuge und Übergabe](image-tools.md).

## Vom Wunsch zum Motiv

Übernimm Namen, Seite, Modell und Verfahren aus dem Gespräch. Ohne andere Angaben gelten YubiKey 5C NFC, Rückseite, scan-v2 und UV-Druck. Nummeriere nur auf Wunsch. „Jörg #2“ bleibt wörtlich stehen. Für eine Serie wiederhole die gewünschte Folge pro Name. Ein leerer Name ergibt im Studio ein reines Bild.

Suche im Katalog mit `node scripts/studio-project.mjs --list --lang de --search Fangzähne`. Ergänze `--mode laser` für Gravurvorlagen. Verwende die Kennung `id` als `styleId`. Zeige bei offenem Stil bis zu drei passende maskierte Varianten. Für eine eigene Bildidee nutze das Bildwerkzeug im Chat, falls verfügbar. Ohne Bildwerkzeug nutze Vorlagen oder liefere einen Bildauftrag. Benenne die tatsächliche Methode. ComfyUI ist eine Option für ausdrücklich lokale Aufträge. Sende Referenzen nur an einen autorisierten Dienst.

Gestalte ein randfüllendes Bild im Verhältnis 32 zu 17. Halte Namen, Geräteabbildung, Loch und Schablone aus dem Hintergrundbild heraus. Beim Profil scan-v2 liegt die Lochmitte links bei (4,0 / 8,5) mm, der Durchmesser der Aussparung beträgt 6 mm. Setze Fangzähne, Augen und Blütenmitten oberhalb oder unterhalb dieser Aussparung. Rechts bleibt die Schriftzone ruhig. Vorn halte Kontakt oder Sensor frei, beim Bio zusätzlich beide LEDs. Prüfe das konkrete Profil. Verschiebe bei einem Konflikt das Motiv. Die Maske bleibt fest. Vermeide religiöse Symbole. Für Laser eignen sich kräftige schwarze Formen auf Weiß. Farbe, Unterdruck und Lack entfallen.

## Schrift und Übergabe

Für Serien nutze die Pinselschrift oder eine lokale Schrift mit allen benötigten Zeichen. Für einen besonderen Schriftzug erzeuge separat ein transparentes PNG und prüfe auf dunklem Grund jeden Buchstaben samt Akzenten und Ziffern. Binde es an genau eine passende Beschriftung. Ein Namenswechsel löst die Bindung. Bei bereits eingebetteter Schrift prüfe das gesamte Bild und verwende im Renderer `--text-in-art`.

Speichere den abschließenden JSON-Block des Studio-Auftrags als `settings.json` in einem privaten Ordner `JOB`. Für einen neuen Auftrag genügt etwa `{"names":["Jörg"],"styleId":"atelier-biss"}`. Arbeite vom Skill-Ordner aus.

```sh
node scripts/studio-project.mjs --lang de --config "$JOB/settings.json" --out "$JOB/Entwurf.json"
```

Ergänze für ein eigenes Bild `--art "$JOB/bild.png"` und für ein Wortbild `--lettering "$JOB/wort.png" --lettering-text "Jörg"`. Öffne die JSON-Datei im Studio über **Öffnen**. Prüfe die maskierte Vorschau und liefere sie mit dem Projekt. Ohne Dateiausführung liefere verfügbare Rohbilder als ungeprüfte Entwürfe für **Eigenes Motiv** und **Eigenen Schriftzug laden**.

Für die Passprobe verwende **Passschablone** in Originalgröße (32 × 17 mm). Prüfe Außenkontur und Ringloch am echten Key sowie vorn alle Funktionsflächen. Bis dahin bleibt die Ausgabe ein Entwurf. Für Befehle, Schichten und Freigaben siehe [Werkzeuge](skill-tools.md). Gib keine Maschinenparameter vor.
