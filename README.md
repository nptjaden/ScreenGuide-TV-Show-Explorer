# TV Show Explorer

## Project
ScreenGuide is a simple TV show explorer and episode guide for people who want to find a television show and plan how much time they need to watch it.

## Intended audience
TV viewers who want to explore shows, check basic show details, and calculate the viewing time for all episodes or one season.

## Software
- Visual Studio Code or Visual Studio with a web development workflow
- A modern web browser

## Files
- `index.html` – semantic page structure and labeled controls.
- `styles.css` – responsive styling for desktop and mobile screens.
- `script.js` – TVmaze API requests, search results, season filtering, runtime calculation, and error handling.
- `PROJECT_REPORT.md` – project explanation and testing notes.

## API and data credit
This project uses the public TVmaze API:
- Search endpoint: `https://api.tvmaze.com/search/shows?q={query}`
- Selected show details: `https://api.tvmaze.com/shows/{showId}`
- Episode endpoint: `https://api.tvmaze.com/shows/{showId}/episodes`