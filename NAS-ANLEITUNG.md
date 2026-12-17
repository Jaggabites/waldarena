# Waldarena auf der Synology-NAS (mit Mehrspieler)

## Was ist das?
Ein kleiner Server für deine NAS. Er macht zwei Dinge:
- Er zeigt Waldarena im Browser an, im Heimnetz unter `http://<NAS-IP>:8085`.
- Er ersetzt die Datenbank und das Zusammenspielen, die sonst über Claude laufen.

Alle iPads, die diese Adresse öffnen, spielen in **derselben Welt** und sehen sich gegenseitig: Handball 1 gegen 1, Siebenmeter, Sport-Arena, G7 und Kämpfen.

## Installation (Container Manager, DSM 7.2)
1. Lade das Repo von GitHub herunter (**Code → Download ZIP**) oder klone es. Leg den Ordner auf die NAS, zum Beispiel nach `/volume1/docker/waldarena`.
2. Öffne den **Container Manager** und geh auf **Projekt** → **Erstellen**.
   - Projektname: `waldarena`
   - Pfad: den Ordner `waldarena` auswählen
   - Quelle: „Vorhandene docker-compose.yml verwenden“
3. Klick auf **Weiter** und dann auf **Fertig**. Das Image wird gebaut, das dauert ungefähr 1 Minute.
4. Öffne im Browser `http://<NAS-IP>:8085`.

Den Port kannst du in der `docker-compose.yml` ändern (`"8085:8080"`).

## Als App auf dem iPad
1. Öffne in Safari `http://<NAS-IP>:8085`.
2. Tippe auf **Teilen** und dann auf **„Zum Home-Bildschirm“**.
3. Waldarena startet jetzt mit eigenem Symbol im Vollbild.

## Spielstand und Backup
- Alles steht in `waldarena/data/db.json`: Welten, Bauten, Tiere, Erfindungen und Mods.
- Für ein Backup reicht es, diese Datei zu sichern, zum Beispiel mit Hyper Backup.
- Figur, Freunde und Hochzeit speichert jedes iPad für sich im Browser.

## Spiel aktualisieren
1. Hol dir den neuesten Stand aus GitHub, entweder mit `git pull` oder per ZIP. Den Ordner `data/` nicht überschreiben!
2. Starte im Container Manager das Projekt neu, mit **Erstellen** (neu bauen).

Dieselbe `index.html` läuft auch auf GitHub Pages. Dort spielt jeder allein und speichert im Browser. Über die NAS spielt ihr zusammen.

## Was hier nicht geht
- **„Claude zeichnet“** bei den Erfindungen. Der normale Erfinder klappt aber.
- **Spracheingabe**. Die Bildschirmtastatur des iPads hat aber selbst ein Mikrofon zum Diktieren.

## Sicherheit
Der Server ist nur für dein Heimnetz gedacht. Gib den Port **nicht** im Router nach außen frei, denn es gibt kein Passwort.
