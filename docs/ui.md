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
- Chroniony nagłówek zawiera link marki, wybór motywu i menu użytkownika. Akcje konta (zmiana hasła, e-mail, wylogowanie) pozostają w menu użytkownika. Logo prowadzi do `/home`.
- Publiczny nagłówek zawiera link marki do `/html/standings`, wybór motywu i przycisk logowania. Na desktopie publiczne kategorie używają poziomego paska pod nagłówkiem, tak jak menu chronione.
- Logo aplikacji prowadzi do strony głównej danego układu: `/home` w chronionym navbarze i `/html/standings` w publicznym. W obu przypadkach ma kursor pointer, tooltip i dostępne oznaczenie `aria-label="Strona główna"`; strona główna nie jest osobnym elementem menu.
- Menu desktopowe to poziomy pasek dropdownów. Pozycje bez podgrup mają płaską listę linków; `Liga` i `Historia` pokazują opisane niżej grupy. Publiczne menu ma 21 stron bez aktywnych playoffów i 23 z nimi; trasy prowadzą pod `/html/...`. Kategorie i wspólne etykiety publiczne są takie same na desktopie i mobile.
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

## Dialogi

- Potwierdzenia robić przez `MatDialog` z komponentem dialogu (`mat-dialog-title`, `mat-dialog-content`, `mat-dialog-actions align="end"`). W nowym kodzie nie używać natywnego `confirm()`.
- Etykieta przycisku potwierdzenia mówi, co się stanie (np. „Nadpisz”), a nie „OK”. Drugi przycisk to „Anuluj” (`mat-button`).
- Przy akcji, która nadpisuje lub usuwa dane, domyślny fokus ma „Anuluj” (`cdkFocusInitial`). Esc i kliknięcie w tło oznaczają anulowanie.
- Treść dialogu opisuje skutek akcji, a nie tylko pyta „Czy na pewno?”.

## Powiadomienia (snackbar)

- `MatSnackBar` służy do krótkiego potwierdzenia powodzenia: 5 s, prawy górny róg, przycisk „OK”.
- Błędów nie pokazywać w snackbarze — zostają na stronie jako `.alert` z `role="alert"`, żeby nie zniknęły, zanim użytkownik je przeczyta.
- Informacja potrzebna po zniknięciu snackbara (np. wynik importu) musi być też widoczna na stronie.
- Komunikaty błędów pisze frontend na podstawie statusu HTTP i kodu; surowych komunikatów z backendu nie pokazywać.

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

- Przy szerokości do 700 px pasek kategorii desktopowych znika. Layout chroniony i publiczny pokazują przyklejony do dołu pięcioelementowy pasek; oba używają wspólnego `app-sidebar` i tych samych stylów.
- W menu obowiązują polskie etykiety, a nazwy wspólnych stron są takie same na desktopie i mobile oraz w widoku publicznym i chronionym. Jedyny wyjątek nazwy sekcji: desktopowe `Moja drużyna` na mobile nazywa się `Mój zespół`.
- **Desktop chroniony (maksymalnie 44 strony):** menu w kolejności `Moja drużyna`, warunkowy `Admin`, `Liga`, `Drużyny`, `Transfery`, `Statystyki`, `Historia`, `Pliki`, warunkowe `Synergy`. `Moja drużyna`: Taktyka (`/team-tactics`), Skład (`/rosters`). `Admin`: Panel (`/admin-panel`), Log aktywności (`/activity-log`), Log ustawień (`/tactics-log`), Generator wyników (`/dsg`), Generuj statystyki (`/generate-stats`), Import MDB (`/mdb-import`), Przebudowa bazy (`/rebuild-player-db`). `Liga` ma grupy: Rozgrywki — Tabela (`/standings`), Tabela v2 (`/standings-v2`), Terminarz (`/schedule`); warunkowe Play-offy — Play-off (`/playoffs`), Liderzy play-off (`/playoff-leaders`); Ludzie — Lista GM (`/gm-list`). `Drużyny`: Składy (`/team-rosters`), Statystyki (`/team-statistics`), Kontrakty (`/salary-info`), Kontuzje (`/injury-reserve`). `Transfery`: Transakcje (`/transactions`), Wolni agenci (`/free-agents`), Draft (`/draft-preview`). `Statystyki`: Liderzy (`/league-leaders`), Nagrody (`/wm-awards`), Atrybuty zawodników (`/compare-attributes`). `Historia` ma grupy Drużyny — Wyniki sezonów (`/historical-team-performance`), Rekordy drużynowe (`/team-records`), Mistrzowie (`/past-champions`); Rekordy indywidualne — W meczu (`/player-game-records`), W sezonie (`/player-season-records`), W karierze (`/player-career-records`); Wyróżnienia — Hall of Fame (`/hall-of-fame`), All-Star (`/allstar-winners`), Numery 1 draftu (`/past-picks`). `Pliki`: CSV (`/csv-files`), Porównanie CSV (`/csv-compare`), PBP (`/pbp-files`), Save (`/save-files`). `Synergy`: Sumy (`/advanced-stats`), Średnie (`/advanced-statsp`), Porównanie zawodników (`/compare-stats`), Ranking strzelców (`/scorers-ranking`), Trade Machine (`/trade-machine`) oraz warunkowe Trade Machine Summary (`/trade-machine/summary`).
- **Mobile chroniony:** dolny pasek ma Mój zespół (`sports_basketball`), Liga (`leaderboard`), Drużyny (`groups`), Statystyki (`bar_chart`) i Więcej (`more_horiz`). Mój zespół rozwija Taktyka (`/team-tactics`) i Skład (`/rosters`); Liga — Tabela (`/standings`), Tabela v2 (`/standings-v2`), Terminarz (`/schedule`), warunkowo Play-off (`/playoffs`) i Liderzy play-off (`/playoff-leaders`), oraz Lista GM (`/gm-list`); Drużyny — Składy (`/team-rosters`), Statystyki (`/team-statistics`), Kontrakty (`/salary-info`), Kontuzje (`/injury-reserve`); Statystyki — Liderzy (`/league-leaders`), Nagrody (`/wm-awards`), Atrybuty zawodników (`/compare-attributes`). Więcej otwiera panel z akordeonem, w którym sekcje w kolejności Admin, Transfery, Historia, Pliki, Synergy zawierają te same linki co ich odpowiedniki desktopowe. Ikony sekcji: Admin `settings`, Transfery `swap_horiz`, Historia `history`, Pliki `description`, Synergy `bolt`. W Historii nagłówki grup Drużyny, Rekordy indywidualne i Wyróżnienia są nieklikalne.
- **Desktop publiczny:** pięć kategorii `Liga`, `Drużyny`, `Transfery`, `Statystyki`, `Historia`. `Liga` ma grupy Rozgrywki — Tabela (`/html/standings`), Tabela v2 (`/html/standings-v2`), Terminarz (`/html/schedule`) oraz warunkowe Play-offy — Play-off (`/html/playoffs`), Liderzy play-off (`/html/playoff-leaders`). `Drużyny`: Składy (`/html/team-rosters`), Statystyki (`/html/team-statistics`), Kontrakty (`/html/salary-info`), Kontuzje (`/html/injury-reserve`). `Transfery`: Transakcje (`/html/transactions`), Wolni agenci (`/html/free-agents`), Draft (`/html/draft-preview`). `Statystyki`: Liderzy (`/html/league-leaders`), Nagrody (`/html/wm-awards`). `Historia` ma grupy Drużyny — Wyniki sezonów (`/html/historical-team-performance`), Rekordy drużynowe (`/html/team-records`), Mistrzowie (`/html/past-champions`); Rekordy indywidualne — W meczu (`/html/player-game-records`), W sezonie (`/html/player-season-records`), W karierze (`/html/player-career-records`); Wyróżnienia — Hall of Fame (`/html/hall-of-fame`), All-Star (`/html/allstar-winners`), Numery 1 draftu (`/html/past-picks`). Nagłówki grup są nieklikalne.
- **Mobile publiczny:** dolny pasek ma Liga (`leaderboard`), Drużyny (`groups`), Transfery (`swap_horiz`), Statystyki (`bar_chart`) i Historia (`history`). Rozwijane pozycje zawierają te same linki, etykiety i trasy `/html/...` co odpowiednie kategorie desktopowe; Historia zachowuje grupy Drużyny, Rekordy indywidualne i Wyróżnienia.
- W publicznym menu jest 21 stron bez playoffów i 23, gdy playoffy są aktywne. Chronione menu ma maksymalnie 44 strony przy roli `admin`, aktywnych playoffach, dostępie do Synergy i gotowym podsumowaniu trejdu. Rola `user` nie ma 7 stron Admin; Admin i `komisz` je mają. Synergy jest widoczne dla `admin` zawsze lub dla dowolnej roli, której konto ma `canAccessSynergy` (także `komisz`). Bez dostępu cały moduł Synergy jest ukryty; przy dostępie zawiera 5 stron albo 6, gdy Summary jest gotowe. Nie należy utożsamiać roli `komisz` z automatycznym dostępem do Synergy.
- Linki Play-off i Liderzy play-off w menu obu layoutów są widoczne tylko wtedy, gdy `PlayoffService` potwierdzi dostępność obu plików playoffów. Ich brak zmniejsza menu o 2 strony.
- Trade Machine Summary jest widoczne w menu desktopowym i w sekcji mobilnej Synergy dopiero, gdy `TradeMachineService.summaryReady()` potwierdza przeliczony trejd; bez gotowego wyniku chronione menu ma o jedną stronę mniej. Trasa `/trade-machine/summary` dodatkowo przechodzi przez `tradeSummaryGuard`, który bez wyniku przekierowuje na `/trade-machine`. Stan wyniku jest przechowywany w pamięci aplikacji, więc po odświeżeniu trzeba ponownie uzyskać gotowe podsumowanie.
- Widoczność linków Synergy w menu nie jest identyczna z ochroną wszystkich tras: menu sprawdza `admin` lub `canAccessSynergy`, a `synergyGuard` stosuje tę samą zasadę na chronionych trasach z guardem. Trasa `/advanced-stats` nie ma tego guarda, mimo że jej link jest warunkowo ukrywany w menu.
- Pozycje Mój zespół/Moja drużyna, Liga, Drużyny i Statystyki są menu rozwijanymi; Więcej otwiera panel. Akordeon pozwala otworzyć tylko jedną sekcję naraz. Początkowo otwierana jest sekcja bieżącej strony; gdy bieżąca trasa nie należy do Więcej, domyślnie otwierany jest Admin dla ról `admin`/`komisz`, a dla pozostałych ról wszystkie sekcje są zwinięte.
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
