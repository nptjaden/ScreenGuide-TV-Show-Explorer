const API_BASE = "https://api.tvmaze.com";

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#show-search");
const statusBox = document.querySelector("#status");
const resultsSection = document.querySelector("#results-section");
const resultsContainer = document.querySelector("#results");
const showSection = document.querySelector("#show-section");
const showDetails = document.querySelector("#show-details");
const seasonFilter = document.querySelector("#season-filter");
const episodesContainer = document.querySelector("#episodes");
const episodeCount = document.querySelector("#episode-count");
const runtimeTotal = document.querySelector("#runtime-total");
const seasonCount = document.querySelector("#season-count");
const runtimeEquivalent = document.querySelector("#runtime-equivalent");

let currentEpisodes = [];
let currentShowId = null;

function setStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = `status ${type}`.trim();
  statusBox.classList.remove("hidden");
}

function cleanText(value) {
  // TVmaze summaries contain HTML. Convert them to readable plain text.
  const temporaryElement = document.createElement("div");
  temporaryElement.innerHTML = value || "";
  return temporaryElement.textContent || temporaryElement.innerText || "";
}

function safeImage(image) {
  return image?.medium || image?.original || "https://placehold.co/120x170?text=No+Image";
}

function getYear(date) {
  return date ? date.slice(0, 4) : "Year unavailable";
}

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (!query) {
    setStatus("Please enter a show title before searching.", "error");
    searchInput.focus();
    return;
  }

  resultsSection.classList.add("hidden");
  showSection.classList.add("hidden");
  resultsContainer.innerHTML = "";
  setStatus("Searching TVmaze for shows...");

  try {
    const response = await fetch(`${API_BASE}/search/shows?q=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error(`Search request failed (${response.status}).`);
    const matches = await response.json();

    if (matches.length === 0) {
      setStatus(`No shows found for "${query}". Try another title.`, "error");
      return;
    }

    renderSearchResults(matches);
    resultsSection.classList.remove("hidden");
    setStatus(`Found ${matches.length} matching result(s). Select a show to view its episodes.`, "success");
  } catch (error) {
    setStatus(`${error.message} Check your internet connection and try again.`, "error");
  }
});

function renderSearchResults(matches) {
  resultsContainer.innerHTML = "";
  matches.slice(0, 12).forEach(({ show }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-card";
    button.innerHTML = `
      <img src="${safeImage(show.image)}" alt="" loading="lazy">
      <span>
        <strong></strong>
        <small></small>
      </span>`;
    button.querySelector("strong").textContent = show.name || "Untitled show";
    const genres = show.genres?.length ? show.genres.join(", ") : "Genre unavailable";
    button.querySelector("small").textContent =
      `${getYear(show.premiered)} · ${show.language || "Language unavailable"} · ${genres}`;
    button.addEventListener("click", () => loadSelectedShow(show.id));
    resultsContainer.appendChild(button);
  });
}

async function loadSelectedShow(showId) {
  currentShowId = showId;
  showSection.classList.remove("hidden");
  showDetails.innerHTML = "";
  episodesContainer.innerHTML = "";
  seasonFilter.disabled = true;
  seasonFilter.innerHTML = '<option value="all">All seasons</option>';
  setStatus("Loading show information and episode guide...");

  try {
    // The selected show's ID is used to request its episode endpoint.
    const [showResponse, episodeResponse] = await Promise.all([
      fetch(`${API_BASE}/shows/${showId}`),
      fetch(`${API_BASE}/shows/${showId}/episodes`)
    ]);
    if (!showResponse.ok || !episodeResponse.ok) {
      throw new Error("TVmaze could not load this show's details. Please retry.");
    }

    const [show, episodes] = await Promise.all([
      showResponse.json(),
      episodeResponse.json()
    ]);

    // Ignore stale results if the user selected another show while loading.
    if (currentShowId !== showId) return;

    currentEpisodes = Array.isArray(episodes) ? episodes : [];
    renderShowDetails(show);
    populateSeasonFilter(currentEpisodes);
    renderEpisodes();
    setStatus(`Loaded ${show.name || "the selected show"} successfully.`, "success");
    showSection.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    if (currentShowId === showId) {
      setStatus(`${error.message} Use the Retry button below to try again.`, "error");
      showDetails.innerHTML = '<button type="button" id="retry-button">Retry loading this show</button>';
      document.querySelector("#retry-button").addEventListener("click", () => loadSelectedShow(showId));
    }
  }
}

function renderShowDetails(show) {
  showDetails.innerHTML = `
    <img class="show-poster" src="${safeImage(show.image)}" alt="" />
    <div>
      <p class="eyebrow">SELECTED SHOW</p>
      <h2 id="show-title"></h2>
      <p class="show-meta"></p>
      <p class="show-summary"></p>
    </div>`;
  showDetails.querySelector("h2").textContent = show.name || "Untitled show";
  const genres = show.genres?.length ? show.genres.join(", ") : "Genres unavailable";
  showDetails.querySelector(".show-meta").textContent =
    `${getYear(show.premiered)} · ${show.language || "Language unavailable"} · ${genres} · ${show.status || "Status unavailable"}`;
  showDetails.querySelector(".show-summary").textContent =
    cleanText(show.summary) || "No show description is available.";
}

function populateSeasonFilter(episodes) {
  const seasons = [...new Set(episodes.map(ep => ep.season).filter(Number.isFinite))].sort((a, b) => a - b);
  seasonFilter.innerHTML = '<option value="all">All seasons</option>';
  seasons.forEach(season => {
    const option = document.createElement("option");
    option.value = String(season);
    option.textContent = `Season ${season}`;
    seasonFilter.appendChild(option);
  });
  seasonFilter.disabled = seasons.length === 0;
  seasonCount.textContent = String(seasons.length);
}

seasonFilter.addEventListener("change", renderEpisodes);

function renderEpisodes() {
  const selectedSeason = seasonFilter.value;
  const filtered = selectedSeason === "all"
    ? currentEpisodes
    : currentEpisodes.filter(ep => String(ep.season) === selectedSeason);

  episodesContainer.innerHTML = "";
  episodeCount.textContent = String(filtered.length);

  const totalMinutes = filtered.reduce((total, ep) => total + (Number(ep.runtime) || 0), 0);
  runtimeTotal.textContent = formatRuntime(totalMinutes);
  runtimeEquivalent.textContent = filtered.length
    ? `Text equivalent: ${filtered.length} episode(s) require approximately ${formatRuntime(totalMinutes)} of viewing time.`
    : "Text equivalent: No episodes are available for this selection.";

  if (filtered.length === 0) {
    episodesContainer.innerHTML = '<p class="empty">No episodes are available for this season.</p>';
    return;
  }

  filtered.forEach(ep => {
    const article = document.createElement("article");
    article.className = "episode";
    const number = `S${String(ep.season ?? "?").padStart(2, "0")} · E${String(ep.number ?? "?").padStart(2, "0")}`;
    const date = ep.airdate ? new Date(`${ep.airdate}T00:00:00`).toLocaleDateString() : "Air date unavailable";
    article.innerHTML = `
      <span class="episode-number"></span>
      <div><h3></h3><p></p></div>
      <span class="runtime"></span>`;
    article.querySelector(".episode-number").textContent = number;
    article.querySelector("h3").textContent = ep.name || "Untitled episode";
    article.querySelector("p").textContent = date;
    article.querySelector(".runtime").textContent =
      Number(ep.runtime) > 0 ? `${ep.runtime} min` : "Runtime unavailable";
    episodesContainer.appendChild(article);
  });
}

function formatRuntime(minutes) {
  if (!minutes) return "0 min";
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) return `${remainingMinutes} min`;
  return remainingMinutes ? `${hours} hr ${remainingMinutes} min` : `${hours} hr`;
}
