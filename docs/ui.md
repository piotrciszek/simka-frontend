# Zasady UI

Dokument opisuje wspólny wygląd widoków zalogowanych. Źródłem prawdy dla kolorów są tokeny Angular Material w `src/styles.scss`; komponenty powinny korzystać z tych tokenów lub z istniejących aliasów, a nie definiować własnych kolorów.

## Kolory i motywy

Motywy `theme-light` i `theme-dark` generują tokeny Material 3 przez `mat.theme()`. Obecnie używają `mat.$orange-palette`. Motyw `theme-retro` pozostaje osobnym wyjątkiem.

Preferowane tokeny systemowe:

| Token                                                            | Zastosowanie                          |
| ---------------------------------------------------------------- | ------------------------------------- |
| `--mat-sys-primary` / `--mat-sys-on-primary`                     | Akcent i treść na akcjach głównych    |
| `--mat-sys-primary-container` / `--mat-sys-on-primary-container` | Wypełnione akcje o niższym kontraście |
| `--mat-sys-surface` / `--mat-sys-on-surface`                     | Tło strony i podstawowa treść         |
| `--mat-sys-surface-container`                                    | Panele i drugi poziom powierzchni     |
| `--mat-sys-surface-container-low`                                | Karty                                 |
| `--mat-sys-on-surface-variant`                                   | Treść drugorzędna                     |
| `--mat-sys-outline` / `--mat-sys-outline-variant`                | Obramowania i separatory              |
| `--mat-sys-error`                                                | Błędy                                 |

Istniejące aliasy aplikacji mapują te role na `--bg-primary`, `--bg-secondary`, `--bg-card`, `--text-primary`, `--text-secondary`, `--accent`, `--border` i `--error`. Dla komunikatu sukcesu dostępny jest `--success`. Nowe reguły powinny używać tych aliasów lub bezpośrednio tokenów Material; nie dodawać kolorów hex/rgba w stylach widoków. Zmiany palety wprowadzać przy definicji motywu Material, nie przez ręczne nadpisywanie tokenów w komponentach.

## Typografia

- Domyślna typografia Material to Roboto; treść strony używa roli `--mat-sys-body-medium`.
- Nagłówki stron oznaczać jako `h1.page-title`, tytuły sekcji jako `h2`/`mat-card-title`.
- Używać ról typograficznych Material i jednostek względnych; unikać lokalnych fontów i ręcznych rozmiarów bez potrzeby.
- `Press Start 2P` jest zarezerwowany dla motywu retro.

## Układ strony i nagłówek

- `app-layout` jest powłoką widoków chronionych: nagłówek, nawigacja, przewijany obszar treści.
- Powłoka zajmuje `100dvh`; przewija się `.main-content`, a nie cała strona.
- Na desktopie nagłówek ma co najmniej 60 px, a kategorie nawigacji są w osobnym pasku pod nim.
- Nagłówek zawiera link marki, wybór motywu i menu użytkownika. Akcje konta (zmiana hasła, e-mail, wylogowanie) pozostają w menu użytkownika.
- Treść ma padding 1.5 rem na desktopie. Strony nie powinny tworzyć własnych pasków aplikacji ani przejmować przewijania całego dokumentu.

## Karty i powierzchnie

- Grupować powiązane dane i formularze w `mat-card` / `mat-card-content`.
- Dla sekcji używać klas opisujących rolę, np. `section-card`; kolor i powierzchnię pobierać z tokenów.
- Nie opakowywać każdej pojedynczej wartości w kartę. Układ i szerokość karty należą do widoku, a nie do ogólnego komponentu danych.

## Przyciski

- Używać przycisków Angular Material: `mat-flat-button` lub `mat-raised-button` dla głównej akcji, `mat-stroked-button` dla drugorzędnej, `mat-button` dla lekkich akcji i `mat-icon-button` dla samodzielnych ikon.
- Globalne style w `src/styles.scss` mapują warianty przycisków na tokeny motywu i ustalają promień 10 px. Nie nadpisywać tych tokenów w widokach.
- Akcje ikonowe muszą mieć widoczną lub dostępną nazwę. W trakcie zapisu/wysyłania wyłączać przycisk i pokazywać krótki stan, np. „Zapisywanie…”.

## Tabele

- Dla tabel z definicjami kolumn, sortowaniem lub sticky columns używać `mat-table`.
- Dla prostych list plików wystarczy semantyczna tabela HTML wewnątrz `mat-card`.
- Na małych ekranach szerokie tabele przewijać poziomo w lokalnym kontenerze; nie zmniejszać całej strony, by zmieścić kolumny. Zachować czytelne nagłówki i cel dotyku dla akcji.
- Reguły `.ag-theme-material` są globalne, bo ag-Grid renderuje poza enkapsulacją komponentu. Nie przenosić ich do SCSS widoków.

## Ładowanie, pusty wynik i błąd

Stany powinny być rozłączne i mieć priorytet: ładowanie → błąd → pusty wynik → zawartość.
Przykładowy układ:

```html
@if (loading()) {
<div class="loading" role="status">Ładowanie...</div>
} @else if (error()) {
<div class="alert alert-error" role="alert">{{ error() }}</div>
} @else if (items().length === 0) {
<p class="empty" role="status">Brak wyników.</p>
} @else {
<!-- Zawartość widoku -->
}
```

Nie pokazywać jednocześnie pustego wyniku i błędu pobierania. Wspólny komponent stanu jest możliwym kandydatem do wydzielenia, ponieważ ten wzorzec występuje w kilku widokach; obecnie stany pozostają lokalne.

## Zachowanie na telefonie

- Przy szerokości do 700 px pasek kategorii desktopowych znika, a pięcioelementowa nawigacja przykleja się do dołu ekranu.
- Dolna nawigacja uwzględnia `env(safe-area-inset-bottom)`. Zachować dodatkowy dolny padding treści, aby ostatni element nie znalazł się pod paskiem.
- Nagłówek zwęża się do co najmniej 56 px; nazwa użytkownika i chevron menu są ukrywane, ale przycisk profilu pozostaje dostępny.
- Przy szerokości do 600 px zachować dla kontrolek nagłówka cel dotykowy co najmniej 44 × 44 px.
- Menu kategorii pozostaje osiągalne dotykiem i klawiaturą; nie uzależniać obsługi wyłącznie od hovera.

## Komponenty do ponownego użycia

- `app-layout` — powłoka chronionych stron.
- `app-navbar` — marka, motyw i akcje użytkownika.
- `app-sidebar` — nawigacja kategorii desktop/mobile.
- `app-player-compare` — porównanie graczy; używać zamiast kopiowania jego widoku.
- `app-iframe-viewer` — prezentacja zewnętrznych/legacy widoków w iframe.
- Angular Material `mat-card`, `mat-table` i warianty przycisków są podstawowymi elementami UI; nie tworzyć ich odpowiedników bez potrzeby.

Listy CSV, PBP i Save mają podobne obramowanie tabeli, ale różnią się obsługą folderów, linkami i akcjami. Tabele pozostają lokalne; wydzielenie generycznej tabeli wymagałoby konfiguracji specyficznej dla każdego typu pliku.
