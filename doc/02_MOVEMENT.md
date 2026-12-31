# Bewegung und Steuerung

Die Szene enthält einen steuerbaren Quader. Er dreht sich nicht mehr automatisch: Die Szene wird weiterhin in jedem Animationsframe gerendert, aber Position und Ausrichtung ändern sich nur bei gedrückten WASD-Tasten.

## Tasten

| Taste | Verhalten |
| --- | --- |
| `W` | Vorwärts in Blickrichtung des Quaders gehen |
| `S` | Rückwärts entgegen der Blickrichtung gehen |
| `A` | Nach links drehen |
| `D` | Nach rechts drehen |

`A` und `D` drehen den Quader auf der Y-Achse; sie bewegen ihn nicht seitwärts. `W` und `S` bewegen ihn entlang seiner aktuellen Ausrichtung. Tasten können gleichzeitig gehalten werden, zum Beispiel `W` und `A`, um beim Vorwärtsgehen nach links zu drehen.

## Umsetzung

In `src/main.ts` werden gedrückte Tasten in einem `Set` gespeichert. `keydown` fügt WASD hinzu, `keyup` entfernt die Taste. Beim Verlassen des Browserfensters wird das Set geleert, damit keine Taste dauerhaft als gedrückt gilt.

Pro Animationsframe wird die verstrichene Zeit in Sekunden (`deltaSeconds`) berechnet und auf 0,05 Sekunden begrenzt. Dadurch hängt die Geschwindigkeit weniger von der Bildrate ab und lange Frame-Pausen verursachen keinen großen Bewegungssprung. Die erste Frame-Zeitspanne ist null.

- Drehgeschwindigkeit: `2.5` Radiant pro Sekunde.
- Laufgeschwindigkeit: `3` Three.js-Welteinheiten pro Sekunde.
- Die Vorwärtsrichtung ergibt sich aus dem Y-Winkel `yaw` des Quaders: `(sin(yaw), 0, cos(yaw))`.
- Die Bewegung ändert nur X und Z; die Höhe Y bleibt unverändert.

Die Kamera bleibt an ihrer festen Position und folgt dem Quader nicht. Die Vorderseite (+Z-Seite) ist violett, die übrigen fünf Seiten sind hellblau-grau.

## Noch nicht vorhanden

Es gibt keine Sprung- oder Laufanimation, Kollisionserkennung, Spielfeldgrenzen oder Kamera-Verfolgung. Der Quader kann daher frei über das Grid hinaus bewegt werden.
