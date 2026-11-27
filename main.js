import { countries } from "./countries.js";

const homeView = document.querySelector("#home-view");
const detailView = document.querySelector("#detail-view");
const detailContent = document.querySelector("#detail-content");
const grid = document.querySelector("#grid");
const empty = document.querySelector("#empty");
const searchInput = document.querySelector("#search");
const filterToggle = document.querySelector("#filter-toggle");
const regionRadios = document.querySelectorAll('input[name="region"]');
const themeToggle = document.querySelector("#theme-toggle");
const backBtn = document.querySelector("#back-btn");
const logoBtn = document.querySelector("#logo-btn");

const numberFormat = new Intl.NumberFormat("en-US");

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cardTemplate(c) {
  return `
    <article class="card"
             data-code="${escapeHTML(c.alpha3Code)}"
             data-region="${escapeHTML(c.region.toLowerCase())}"
             data-name="${escapeHTML((c.name + " " + c.nativeName).toLowerCase())}">
      <img class="card__flag" src="${escapeHTML(c.flag)}" alt="Flag of ${escapeHTML(c.name)}" loading="lazy">
      <div class="card__body">
        <h2 class="card__name">${escapeHTML(c.name)}</h2>
        <p><span class="label">Population:</span> ${numberFormat.format(c.population)}</p>
        <p><span class="label">Region:</span> ${escapeHTML(c.region)}</p>
        <p><span class="label">Capital:</span> ${escapeHTML(c.capital || "—")}</p>
      </div>
    </article>`;
}

grid.innerHTML = countries.map(cardTemplate).join("");
const cards = [...grid.querySelectorAll(".card")];

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const checked = document.querySelector('input[name="region"]:checked');
  const region = checked ? checked.id.replace("r-", "") : "all";

  let visible = 0;
  for (const card of cards) {
    const show =
      card.dataset.name.includes(query) &&
      (region === "all" || card.dataset.region === region);
    card.hidden = !show;
    if (show) visible++;
  }
  empty.hidden = visible > 0;
}

searchInput.addEventListener("input", applyFilters);

regionRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    applyFilters();
    filterToggle.checked = false;
  });
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") filterToggle.checked = false;
});

function showCountryDetail(country) {
  const borders = country.borders.length
    ? country.borders
        .map((code) => {
          const neighbour = countries.find((c) => c.alpha3Code === code);
          return neighbour
            ? `<button type="button" class="border-tag" data-alpha3="${escapeHTML(code)}">${escapeHTML(neighbour.name)}</button>`
            : `<button type="button" class="border-tag" disabled title="Not in the list">${escapeHTML(code)}</button>`;
        })
        .join("")
    : `<span>None</span>`;

  detailContent.innerHTML = `
    <div class="detail__layout">
      <img class="detail__flag" src="${escapeHTML(country.flag)}" alt="Flag of ${escapeHTML(country.name)}">
      <div>
        <h2 class="detail__name">${escapeHTML(country.name)}</h2>
        <div class="detail__cols">
          <div>
            <p><span class="label">Native Name:</span> ${escapeHTML(country.nativeName)}</p>
            <p><span class="label">Population:</span> ${numberFormat.format(country.population)}</p>
            <p><span class="label">Region:</span> ${escapeHTML(country.region)}</p>
            <p><span class="label">Sub Region:</span> ${escapeHTML(country.subregion)}</p>
            <p><span class="label">Capital:</span> ${escapeHTML(country.capital || "—")}</p>
          </div>
          <div>
            <p><span class="label">Area:</span> ${numberFormat.format(country.area)} km²</p>
            <p><span class="label">Currencies:</span> ${escapeHTML(country.currencies.map((c) => c.name).join(", "))}</p>
            <p><span class="label">Languages:</span> ${escapeHTML(country.languages.join(", "))}</p>
            <p><span class="label">Timezones:</span> ${escapeHTML(country.timezones.length > 3 ? country.timezones[0] + " … " + country.timezones[country.timezones.length - 1] : country.timezones.join(", "))}</p>
          </div>
        </div>
        <div class="detail__borders">
          <span class="label">Border Countries:</span>
          ${borders}
        </div>
      </div>
    </div>`;

  detailContent.querySelectorAll(".border-tag[data-alpha3]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = countries.find((c) => c.alpha3Code === btn.dataset.alpha3);
      if (target) showCountryDetail(target);
    });
  });

  homeView.classList.add("hidden");
  detailView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showHome() {
  detailView.classList.add("hidden");
  homeView.classList.remove("hidden");
}

backBtn.addEventListener("click", showHome);

logoBtn.addEventListener("click", () => {
  showHome();
  searchInput.value = "";
  document.querySelector("#r-all").checked = true;
  filterToggle.checked = false;
  applyFilters();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function loadTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
  } catch (e) {}
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

themeToggle.checked = loadTheme();

themeToggle.addEventListener("change", () => {
  try {
    localStorage.setItem("theme", themeToggle.checked ? "dark" : "light");
  } catch (e) {}
});

applyFilters();
