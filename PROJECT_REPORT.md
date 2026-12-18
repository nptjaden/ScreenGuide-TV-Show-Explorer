# Project Report

## 1. Project overview
**Project name:** ScreenGuide – TV Show Explorer

**Intended users:** Television viewers who want to discover a show and plan their viewing time.

**Purpose:** The application lets a user search for a television show, choose the correct result using details such as premiere year, language, and genre, and view its episode guide.

## 2. Main feature
The main feature is a season filter and watch-time calculator. When the user selects a season, JavaScript filters the episode data and calculates the total runtime of the episodes shown. The page updates the episode count, total watch time, and a text equivalent immediately.

## 3. API request mapping
| User action | API endpoint | Data used |
|---|---|---|
| Search for a title | `/search/shows?q={query}` | Show ID, name, image, premiere date, language, genres |
| Select a search result | `/shows/{showId}` | Show name, image, summary, language, genres, status |
| Load episodes | `/shows/{showId}/episodes` | Season, episode number, name, air date, runtime |

The selected show's ID is used for the second API request. The app uses `fetch()` and checks the response status before reading JSON data.

## 4. HTML and CSS decisions
The page uses semantic elements including `header`, `main`, `section`, `form`, and `footer`. Form controls have labels, the status area uses `role="status"` and `aria-live`, and buttons can be reached using the keyboard. CSS Grid and Flexbox create the layout. A media query changes the layout for narrow phone screens.

## 5. JavaScript decisions
JavaScript listens for the search form submission, requests data from TVmaze, and creates result cards. When a result is selected, the app requests show details and episodes using that show's ID. The season filter processes the episode array with `filter()`, while `reduce()` calculates total runtime. The page updates without reloading.

## 6. Error handling and accessibility
- Displays a loading message while requests are running.
- Displays a message when no search results are found.
- Catches failed requests and provides a retry button for loading a selected show again.
- Uses fallback poster images and text when values are missing.
- Keeps results associated with the currently selected show.
- Uses labels, keyboard-focus styles, and a text equivalent for the watch-time graphic/statistics.

## 7. Test plan
| Test | Steps | Expected result |
|---|---|---|
| Successful search | Search for `Friends` | Matching show results appear |
| Select a show | Select one result | Show details and episodes load |
| Filter season | Choose a season | Only that season's episodes appear and totals update |
| Empty search result | Search for a made-up title | A no-results message appears |
| Blank search | Submit an empty field | A validation message appears |
| Request failure | Turn off internet and search | An error message asks the user to retry |
| Responsive layout | Resize browser to phone width | Content rearranges for a narrow screen |

## 8. Run instructions
Open the project folder in Visual Studio or Visual Studio Code and open `index.html` in a modern browser. An internet connection is required to retrieve TVmaze data.

## 9. Data credit
Television show and episode data are provided by [TVmaze](https://www.tvmaze.com/). This is an educational project and is not affiliated with TVmaze.

## 10. Submission checklist
- [ ] Test every detail and check over.