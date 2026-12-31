# Amelie: Bewegung und Animation

Amelie ist `character-female-f` aus Kenneys Mini Characters. Das GLB-Modell und seine 32 Animationen liegen in `assets/kenney_mini-characters/Models/GLB format/`. Der Code verwendet `idle`, `walk`, `sprint` und `jump`; das Modell wird unter dem Namen `amelie` gesteuert.

## Tasten

| Taste | Verhalten |
| --- | --- |
| `W` | In Blickrichtung vorwärts gehen |
| `S` | Entgegen der Blickrichtung rückwärts gehen |
| `A` | Nach links drehen |
| `D` | Nach rechts drehen |
| `Shift` + `W` | Sprinten |

`A` und `D` steuern Amelies Drehung auf der Y-Achse; sie bewegen sie nicht seitwärts. Die Links-/Rechtslenkung im Stand und bei `W` ist korrigiert; die bisherige Rückwärtslenkung mit `S` bleibt unverändert. Beim Drehen auf der Stelle spielt `walk`, damit die Bewegung nicht statisch wirkt.

## Physischer Joystick oder Gamepad

Den Controller verbinden, die Vorschau fokussieren und eine Controller-Taste drücken, damit der Browser das Gerät freigibt. Die ersten beiden Achsen steuern Amelie: hoch/runter geht sie vorwärts/rückwärts, links/rechts dreht sie. Beim diagonalen Gehen bleibt mehr Tempo erhalten; je stärker der Stick in Laufrichtung ausgelenkt ist, desto mehr Seitenausschlag ist zum Lenken nötig.

Bei Standard-Gamepads gilt:

| Eingabe | Verhalten |
| --- | --- |
| Linker Stick | Gehen und lenken |
| `X` (linke Aktionstaste auf Xbox-Controllern) | Springen |
| `A` (untere Aktionstaste auf Xbox-Controllern) + vorwärts | Sprinten |
| Rechter Stick | Kamera um Amelie drehen und neigen |
| Rechten Stick drücken (`R3`) | Kamera sanft hinter Amelie zentrieren |

WASD und `Shift` bleiben verfügbar.

## Animationen und Modell

`idle` startet nach dem Laden. `walk` läuft beim Gehen (`W`/`S`) und Drehen (`A`/`D`). `sprint` läuft bei Vorwärtsbewegung mit `Shift` oder Gamepad-`A`; bei voller Auslenkung gleitet die Bewegungsgeschwindigkeit dabei weich von 3 auf 6 Welteinheiten pro Sekunde. Bei `S` bewegt sich Amelie rückwärts, aber es wird derselbe Vorwärts-Gehclip verwendet.

Ein Druck auf Gamepad-`X` startet am Boden einen Sprung mit dem `jump`-Clip. Amelie kann sich in der Luft weiter bewegen. Nach der Landung wechselt sie zurück zur passenden Bodenanimation; Halten von `X` löst keinen weiteren Sprung aus.

Die Kenney-GLBs verweisen auf `Textures/colormap.png`. Separate `THREE.LoadingManager` leiten die relative Textur-URL jeweils auf die passende von Vite aufgelöste Textur um. Amelie wird anhand ihrer Bounding Box auf die Bodenhöhe `Y = 0` gesetzt.

## Vorstadt-Testblock

Der erste Block enthält `building-type-a` und `building-type-t`, Wegsegmente (`path-long`, `path-short`) und je zwei kleine sowie große Bäume. Alle Stadtmodelle sind gegenüber der vorherigen Fassung viermal größer skaliert; der City-Root behält Faktor `2.2`, jedes Modell erhält zusätzlich Faktor `4`. Eine Grasfläche ersetzt das Debug-Grid; die Wegstücke verbinden die Hausfronten über einen Querverband. Das Kit enthält keine eigenen Straßen- oder Kreuzungsmodelle.

## Steuerung

Gedrückte Tasten liegen in einem `Set`: `keydown` fügt WASD und Shift hinzu, `keyup` entfernt sie, und bei `window.blur` wird das Set geleert.

- Drehgeschwindigkeit: `2.5` Radiant pro Sekunde.
- Gehgeschwindigkeit: `3` Three.js-Welteinheiten pro Sekunde.
- Sprintgeschwindigkeit: `6` Three.js-Welteinheiten pro Sekunde (`Shift` oder Gamepad-`A` bei Vorwärtsbewegung).
- Die Vorwärtsrichtung folgt dem Y-Winkel `yaw`: `(sin(yaw), 0, cos(yaw))`.
- Gehen und Sprinten finden auf der XZ-Ebene statt; ein Sprung hebt Amelie für rund `0,65` Sekunden bis zu `0,85` Einheiten an. `deltaSeconds` ist auf 0,05 Sekunden begrenzt; der erste Frame hat Delta 0.
- Die Verfolgerkamera bleibt hinter Amelie und schwingt bei Bewegung und Richtungswechseln sanft nach. Der rechte Stick ändert den Blickwinkel relativ zu Amelies Ausrichtung; `R3` setzt diesen Winkel zurück. Ist ein Haus im Weg, rückt die Kamera näher und fährt anschließend wieder sanft zurück.
- Häuser und Baumstämme blockieren Amelie auch beim Sprinten und Springen. Läuft sie schräg auf ein Hindernis zu, gleitet sie daran entlang. Wege und Baumkronen blockieren die Bewegung nicht.

Es gibt keine Spielfeldgrenzen; Amelie kann über die Grasfläche hinauslaufen.
