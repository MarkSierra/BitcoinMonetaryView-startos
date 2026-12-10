import { VersionInfo } from '@start9labs/start-sdk'
import { settingsJson } from '../fileModels/settings.json'
import { i18n } from '../i18n'

export const current = VersionInfo.of({
  version: '0.3.15:0',
  releaseNotes: {
    en_US: `Updated Monetary View to 0.3.15.

**Changes**

- Bitcoin Roots is supported, next to Bitcoin Core and Knots
- While the scan is up to date, the status bar is a single line
- On phones, the header, the tabs and the status line stay at the top of the screen
- Analysed blocks: the Height column stays in view when the table scrolls sideways, and the table loads 16 blocks at a time
- History: the three charts come first, then Custom range
- Spam by carrier: the "Show as table" button is gone; the legend next to the chart shows the same figures

**Fixes**

- Damaged settings are saved aside and rebuilt. Set Web Password asks for a new password. Scans that used different spam rules keep their results until the rules are confirmed.

Release notes of [0.3.15](https://github.com/MarkSierra/BitcoinMonetaryView/releases/tag/v0.3.15)`,
    de_DE: `Monetary View auf 0.3.15 aktualisiert.

**Änderungen**

- Bitcoin Roots wird unterstützt, neben Bitcoin Core und Knots
- Solange der Scan auf dem neuesten Stand ist, ist die Statusleiste eine einzige Zeile
- Auf Smartphones bleiben Kopfzeile, Tabs und Statuszeile oben am Bildschirm
- Analysierte Blöcke: Die Spalte Höhe bleibt sichtbar, wenn die Tabelle seitlich scrollt, und die Tabelle lädt 16 Blöcke auf einmal
- Verlauf: Zuerst kommen die drei Diagramme, dann Eigener Zeitraum
- Spam nach Art: Die Schaltfläche „Als Tabelle anzeigen“ entfällt; die Legende neben dem Diagramm zeigt dieselben Zahlen

**Behoben**

- Beschädigte Einstellungen werden separat gespeichert und neu erstellt. Die Aufgabe Web-Passwort festlegen fordert ein neues Passwort an. Ergebnisse mit abweichenden Spam-Regeln bleiben erhalten, bis die Regeln bestätigt werden.

Versionshinweise zu [0.3.15](https://github.com/MarkSierra/BitcoinMonetaryView/releases/tag/v0.3.15)`,
    es_ES: `Monetary View actualizado a 0.3.15.

**Cambios**

- Bitcoin Roots es compatible, junto a Bitcoin Core y Knots
- Mientras el escaneo está al día, la barra de estado ocupa una sola línea
- En los móviles, la cabecera, las pestañas y la línea de estado se quedan en la parte superior de la pantalla
- Bloques analizados: la columna Altura sigue visible cuando la tabla se desplaza hacia los lados, y la tabla carga 16 bloques cada vez
- Historial: primero vienen los tres gráficos y después Intervalo personalizado
- Spam por tipo: desaparece el botón «Mostrar como tabla»; la leyenda junto al gráfico muestra las mismas cifras

**Correcciones**

- Se guarda una copia de los ajustes dañados antes de reconstruirlos. La tarea Establecer contraseña web pide una contraseña nueva. Los resultados obtenidos con reglas de spam distintas se conservan hasta que se confirmen las reglas.

Notas de la versión [0.3.15](https://github.com/MarkSierra/BitcoinMonetaryView/releases/tag/v0.3.15)`,
    fr_FR: `Monetary View mis à jour vers 0.3.15.

**Changements**

- Bitcoin Roots est pris en charge, en plus de Bitcoin Core et Knots
- Tant que l’analyse est à jour, la barre d’état tient sur une seule ligne
- Sur les téléphones, l’en-tête, les onglets et la ligne d’état restent en haut de l’écran
- Blocs analysés : la colonne Hauteur reste visible quand le tableau défile latéralement, et le tableau charge 16 blocs à la fois
- Historique : les trois graphiques viennent d’abord, puis Période personnalisée
- Spam par type : le bouton « Afficher sous forme de tableau » disparaît ; la légende à côté du graphique montre les mêmes chiffres

**Corrections**

- Les réglages endommagés sont sauvegardés, puis recréés. La tâche Définir le mot de passe web demande un nouveau mot de passe. Les résultats obtenus avec d’autres règles de spam sont conservés jusqu’à la confirmation des règles.

Notes de version de [0.3.15](https://github.com/MarkSierra/BitcoinMonetaryView/releases/tag/v0.3.15)`,
    pl_PL: `Zaktualizowano Monetary View do 0.3.15.

**Zmiany**

- Obsługiwany jest Bitcoin Roots, obok Bitcoin Core i Knots
- Gdy skanowanie jest aktualne, pasek stanu zajmuje jedną linię
- Na telefonach nagłówek, karty i linia stanu zostają u góry ekranu
- Przeanalizowane bloki: kolumna Wysokość pozostaje widoczna, gdy tabela przewija się w bok, a tabela wczytuje po 16 bloków
- Historia: najpierw trzy wykresy, potem Własny zakres
- Spam według rodzaju: przycisk „Pokaż jako tabelę” zniknął; legenda obok wykresu pokazuje te same liczby

**Poprawki**

- Uszkodzone ustawienia są zapisywane osobno i odtwarzane. Zadanie Ustaw hasło do interfejsu prosi o nowe hasło. Wyniki uzyskane przy innych regułach spamu pozostają zachowane do czasu potwierdzenia reguł.

Informacje o wydaniu [0.3.15](https://github.com/MarkSierra/BitcoinMonetaryView/releases/tag/v0.3.15)`,
  },
  migrations: {
    up: async () => {},
    down: async () => {
      const settings = await settingsJson.read().once()
      if (settings?.carrier_policy == null) {
        throw new Error(
          i18n(
            'Confirm the scan rules with Spam Rules before downgrading Monetary View.',
          ),
        )
      }
    },
  },
})
