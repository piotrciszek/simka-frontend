# Zasady UI

Dokument opisuje wspólny wygląd widoków publicznych i chronionych. Źródłem prawdy dla kolorów są tokeny Angular Material w `src/styles.scss`; komponenty powinny korzystać z tych tokenów lub z istniejących aliasów, a nie definiować własnych kolorów.

## Kolory i motywy

`src/styles.scss` definiuje dokładnie jedno `mat.theme()` i po nim nadpisuje tokeny przez `mat.theme-overrides()`. Kolory par jasny/ciemny są zapisane jako `light-dark(jasny, ciemny)`; wybór z `ThemeService` ustawia `color-scheme` na elemencie `html` i zapisuje nazwę motywu w `localStorage` pod kluczem `simbasket-theme`. `theme-retro` pozostaje dodatkowym wyjątkiem; nowy UI powinien obsługiwać co najmniej motywy jasny i ciemny.

| Token                                                                | Jasny                 | Ciemny                | Zastosowanie                             |
| -------------------------------------------------------------------- | --------------------- | --------------------- | ---------------------------------------- |
| `surface`, `background`                                              | `#EEF1F6`             | `#0F1A2E`             | Tło strony i powierzchni głównej         |
| `surface-container-lowest`, `-low`, bez sufiksu, `-high`, `-highest` | `#FFFFFF`             | `#18263F`             | Karty, panele i warstwy powierzchni      |
| `on-surface`, `on-background`                                        | `#14213D`             | `#F2F5FA`             | Podstawowy tekst                         |
| `on-surface-variant`                                                 | `#4D5B75`             | `#A9B6CC`             | Tekst drugorzędny                        |
| `outline-variant`                                                    | `#D5DCE8`             | `#2C3D5E`             | Delikatne obramowania i separatory       |
| `outline`                                                            | `#4D5B75`             | `#A9B6CC`             | Wyraźne obramowania                      |
| `primary`                                                            | `#B84700`             | `#FF8A3D`             | Akcent i główne akcje                    |
| `on-primary`                                                         | `#FFFFFF`             | `#1C0D02`             | Treść na akcjach głównych                |
| `primary-container` / `on-primary-container`                         | `#F7D8C5` / `#431B08` | `#65300F` / `#FFE9DD` | Zaznaczone akcje i chipy w kolorze marki |
| `secondary-container` / `on-secondary-container`                     | `#DCE7F5` / `#14213D` | `#263B5C` / `#E6EDF8` | Zaznaczone neutralne elementy i chipy    |
| `error` / `on-error`                                                 | `#B3261E` / `#FFFFFF` | `#FFB4AB` / `#690005` | Błędy                                    |

Zmienne aplikacji: `--sb-court` (`#F4E3CC` / `#1F3357`), `--sb-warning` (`#7A5C00` / `#FFD166`), `--sb-success` (`#1B6E3A` / `#7FD18B`) i `--sb-info` (`#1D5FB4` / `#8AB8FF`). Używać ich odpowiednio dla boiska, ostrzeżeń, powodzenia i informacji.

Aliasami zgodności są `--bg-primary`, `--bg-secondary`, `--bg-card`, `--surface`, `--text-primary`, `--text-secondary`, `--accent`, `--accent-hover`, `--border`, `--error`, `--success`, `--warning` i `--info`; wszystkie mapują się na tokeny Material lub zmienne `--sb-*`.

**Zakaz kolorów na sztywno w komponentach.** Nie wpisywać hex, `rgb/rgba`, nazw kolorów ani własnych kolorowych wartości w SCSS/HTML/TS komponentów. Używać `--mat-sys-*`, `--sb-*` albo aliasów zgodności. Kolory i stany AG Grid mapować na te same tokeny w globalnym `styles.scss`. Nowe wartości palety definiować wyłącznie w `mat.theme-overrides()`.

## Typografia

- W motywach jasnym i ciemnym tekst bazowy to Barlow, a nagłówki używają Barlow Condensed. Oba fonty są ładowane globalnie i skonfigurowane jako `plain-family` oraz `brand-family` w typografii Angular Material. Retro zachowuje dotychczasowe fonty i paletę przez własne aliasy tokenów.
- Nagłówki stron oznaczać jako `h1.page-title`, tytuły sekcji jako `h2`/`mat-card-title`.
- Używać ról typograficznych Material i jednostek względnych; unikać lokalnych fontów i ręcznych rozmiarów bez potrzeby.
- `Press Start 2P` jest zarezerwowany dla motywu retro.

## Układ strony i nagłówek

- `app-layout` i `app-public-layout` są powłokami widoków: nagłówek, nawigacja, przewijany obszar treści.
- Powłoka zajmuje `100dvh`; przewija się `.main-content`, a nie cała strona.
- Na desktopie nagłówek ma co najmniej 60 px, a kategorie nawigacji są w osobnym pasku pod nim.
- Chroniony nagłówek zawiera link marki, wybór motywu i menu użytkownika. Akcje konta (zmiana hasła, e-mail, wylogowanie) pozostają w menu użytkownika.
- Publiczny nagłówek zawiera link marki do `/html/standings`, wybór motywu i przycisk logowania. Na desktopie publiczne kategorie nie są dropdownami w nagłówku: używają tego samego poziomego paska kategorii pod nagłówkiem co widoki chronione.
- Logo aplikacji w chronionym navbarze prowadzi do `/home`, ma kursor pointer, tooltip i dostępne oznaczenie `aria-label="Strona główna"`. Pozycja `Home` nie jest ponownie renderowana jako osobny element desktopowego menu.
- Logo aplikacji w publicznym navbarze prowadzi do `/html/standings`, ma kursor pointer, tooltip i dostępne oznaczenie `aria-label="Strona główna"`.
- Wspólny desktopowy pasek kategorii używa poziomych dropdownów. Pozycje bez podgrup mają płaską listę linków; `Liga` i `Historia` mają nagłówki grup. W publicznym menu znajdują się 23 publiczne strony, a linki prowadzą pod `/html/...`. Kategorie i etykiety publicznego menu desktopowego są takie same jak w publicznym menu mobilnym.
- Nagłówki grup w dropdownach są nieklikalne, mniejsze i wyróżnione separatorem. Nie mogą pozostawać w menu, gdy cała grupa jest warunkowo ukryta.
- Pozycje desktopowe podświetlać, gdy bieżąca trasa należy do ich linków. Używać tokenów Material i nie wpisywać kolorów na sztywno.
- Warunkowe sekcje menu nie mogą zostawiać pustych pozycji ani osieroconych nagłówków; filtrację zachować przed renderowaniem konfiguracji.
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
- Reguły `.ag-theme-material` są globalne, bo ag-Grid renderuje poza enkapsulacją komponentu. Kolory tła, tekstu, nagłówków, obramowania, hover, zaznaczenia i focusu korzystają z tych samych tokenów Material. Nie przenosić ich do SCSS widoków.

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

- Przy szerokości do 700 px pasek kategorii desktopowych znika. Widoki chronione i publiczne pokazują przyklejoną do dołu ekranu pięcioelementową nawigację mobilną. Obie wersje korzystają ze wspólnego komponentu `app-sidebar` i tych samych wysokości oraz stylów paska.
- Dolny pasek chronionego layoutu ma dokładnie pięć pozycji: Mój zespół (`sports_basketball`), Liga (`leaderboard`), Drużyny (`groups`), Statystyki (`bar_chart`) i Więcej (`more_horiz`). Home nie jest osobną pozycją; dostępny jest przez logo w chronionym navbarze.
- Publiczny dolny pasek ma dokładnie pięć pozycji bez pozycji Więcej: Liga (`leaderboard`), Drużyny (`groups`), Transfery (`swap_horiz`), Statystyki (`bar_chart`) i Historia (`history`). Pozycja Home nie jest osobna; dostępna jest przez logo publicznego navbaru prowadzące do `/html/standings`.
- Publiczne menu desktopowe i mobilne mają kategorie Liga, Drużyny, Transfery, Statystyki i Historia. Liga zawiera Tabela, Tabela v2 i Terminarz oraz warunkowo Play-off i Liderzy play-off. Drużyny zawierają Składy, Statystyki, Kontrakty i Kontuzje. Transfery zawierają Transakcje, Wolni agenci i Draft. Statystyki zawierają Liderzy i Nagrody. Historia zawiera Wyniki sezonów, Rekordy drużynowe, Mistrzowie, W meczu, W sezonie, W karierze, Hall of Fame, All-Star i Numery 1 draftu.
- Publiczna Historia zawiera nagłówki grup Drużyny, Rekordy indywidualne i Wyróżnienia. Drużyny: Wyniki sezonów, Rekordy drużynowe i Mistrzowie. Rekordy indywidualne: W meczu, W sezonie i W karierze. Wyróżnienia: Hall of Fame, All-Star i Numery 1 draftu. Podtytuły są nieklikalnymi nagłówkami.
- Play-off i Liderzy play-off są ukrywane, gdy `PlayoffService` zgłasza brak playoffów. Ukryte linki nie zostawiają pustych miejsc.
- Pozycje Mój zespół, Liga, Drużyny i Statystyki są menu rozwijanymi. Pozycja Więcej otwiera panel z akordeonem.
- Chronione menu desktopowe ma sekcję Moja drużyna; mobilna pozycja tej sekcji nazywa się Mój zespół. Obie zawierają Taktyka i Skład. Liga zawiera Tabela, Tabela v2, Terminarz oraz warunkowe Play-off i Liderzy play-off, a także Lista GM. Drużyny zawierają Składy, Statystyki, Kontrakty i Kontuzje. Transfery zawierają Transakcje, Wolni agenci i Draft. Statystyki zawierają Liderzy, Nagrody i Atrybuty zawodników.
- Panel Więcej ma sekcje w kolejności Admin, Transfery, Historia, Pliki i Synergy. Sekcje Admin i Synergy są warunkowe. Admin jest widoczny tylko dla ról `admin` i `komisz`; Synergy dla administratora lub użytkownika z dostępem do Synergy. Play-off i Liderzy play-off pozostają ukryte, gdy `PlayoffService` zgłasza brak playoffów.
- Sekcje panelu Więcej mają ikony: Admin `settings`, Transfery `swap_horiz`, Historia `history`, Pliki `description`, Synergy `bolt`. Admin zawiera Panel, Log aktywności, Log ustawień, Generator wyników, Generuj statystyki i Przebudowa bazy. Transfery zawierają Transakcje, Wolni agenci i Draft. Historia zawiera pod nagłówkami Drużyny, Rekordy indywidualne i Wyróżnienia odpowiednio Wyniki sezonów, Rekordy drużynowe i Mistrzowie; W meczu, W sezonie i W karierze; oraz Hall of Fame, All-Star i Numery 1 draftu. Pliki zawierają CSV, Porównanie CSV, PBP i Save. Synergy zawiera Sumy, Średnie, Porównanie zawodników, Ranking strzelców i Trade Machine; Trade Machine Summary jest dostępne dopiero po przeliczeniu prawidłowego trejdu.
- Akordeon panelu pozwala otworzyć tylko jedną sekcję naraz. Początkowo otwierana jest sekcja bieżącej strony; gdy bieżąca trasa nie należy do Więcej, domyślnie otwierany jest Admin dla ról `admin`/`komisz`, a dla pozostałych ról wszystkie sekcje są zwinięte. Podtytuły historii są nagłówkami nieklikalnymi bez dodatkowego poziomu rozwijania.
- Panel Więcej ma maksymalną wysokość 85% ekranu i przewijany wewnętrzny obszar. Wybranie linku zamyka panel; panel można również zamknąć gestem w dół, tapnięciem w tło i klawiszem Esc.
- Dolna nawigacja uwzględnia `env(safe-area-inset-bottom)`, zachowuje wysokość 64 px plus bezpieczny obszar i dodatkowy dolny padding treści. Podświetla pozycję należącą do bieżącej trasy; strony z panelu Więcej podświetlają pozycję Więcej i aktywny link wewnątrz panelu.
- Każda pozycja paska i sekcja panelu ma dostępny `aria-label`; wiersze linków mają co najmniej 48 px wysokości.
- Nagłówek zwęża się do co najmniej 56 px; nazwa użytkownika i chevron menu są ukrywane, ale przycisk profilu pozostaje dostępny.
- Przy szerokości do 600 px zachować dla kontrolek nagłówka cel dotykowy co najmniej 44 × 44 px.
- Menu kategorii pozostaje osiągalne dotykiem i klawiaturą; nie uzależniać obsługi wyłącznie od hovera.

## Komponenty do ponownego użycia

- `app-layout` — powłoka chronionych stron.
- `app-navbar` — marka, motyw i akcje użytkownika.
- `app-sidebar` — wspólny pasek kategorii desktopowych oraz dolna nawigacja mobilna dla layoutów chronionego i publicznego. Publiczny dolny pasek używa osobnej konfiguracji 5 pozycji, ale tego samego komponentu i stylów co wersja chroniona.
- `app-player-compare` — porównanie graczy; używać zamiast kopiowania jego widoku.
- `app-iframe-viewer` — prezentacja zewnętrznych/legacy widoków w iframe.
- Angular Material `mat-card`, `mat-table` i warianty przycisków są podstawowymi elementami UI; nie tworzyć ich odpowiedników bez potrzeby.

Listy CSV, PBP i Save mają podobne obramowanie tabeli, ale różnią się obsługą folderów, linkami i akcjami. Tabele pozostają lokalne; wydzielenie generycznej tabeli wymagałoby konfiguracji specyficznej dla każdego typu pliku.
