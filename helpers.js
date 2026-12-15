/* =====================================================================
   POKÉ WRAPPED HELPERS  (helpers.js)
   Ready-made tools for the Poké Wrapped coding activity.
   You do NOT need to edit this file. Read it to see how the tools work!

   Quick reference:
     getPokemon(nameOrId)       fetch raw data from PokeAPI (use with await)
     getTypeNames(data)         raw data -> ["fire", "flying"]
     getImage(data)             raw data -> picture URL
     getStats(data)             raw data -> { hp: 78, attack: 84, ... }
     getBestStat(stats)         -> { name: "speed", value: 90 }
     getTotalPower(stats)       -> one number
     getTypeColor(type)         -> a color like "#ff9a4d"
     makeCardHTML(pokemon, rank)   -> HTML for one collector card
     makeEmptySlotHTML(number)     -> HTML for an empty deck slot
     say(text)                  show a message on the page
     enableTilt(container)      cards tilt toward your mouse

   Settings you can change from your own code:
     CARD_SETTINGS.title            text on the side of each card
     CARD_SETTINGS.holoThreshold    total power needed for a shiny card
     TYPE_COLORS.fire = "#ff0000"   change any type color
   ===================================================================== */

// ---------- Settings ----------
const CARD_SETTINGS = {
  title: "POKÉ WRAPPED",
  holoThreshold: 500,
};

const TYPE_COLORS = {
  normal: "#c9c2a8", fire: "#ff9a4d", water: "#5aa9ff", electric: "#ffe14d", grass: "#6fdc7a",
  ice: "#8ee8ee", fighting: "#e5584f", poison: "#b86ae0", ground: "#d9b25f", flying: "#9db4ff",
  psychic: "#ff7eb6", bug: "#b4d83c", rock: "#b8a15a", ghost: "#8068c9", dragon: "#6c5cff",
  dark: "#7a6a62", steel: "#a9b8c9", fairy: "#ffb0e0",
};

// ---------- Getting data ----------

// Asks PokeAPI for a Pokémon. Gives back the raw data (a big messy object).
// "async" and "await" mean: wait for the internet to answer before moving on.
async function getPokemon(nameOrId) {
  const url = "https://pokeapi.co/api/v2/pokemon/" + String(nameOrId).toLowerCase().trim();
  const response = await fetch(url);
  if (!response.ok) throw new Error("No Pokémon found for \"" + nameOrId + "\"");
  return await response.json();
}

// Small pickers that dig the useful bits out of the raw data.
function getTypeNames(data) { return data.types.map(t => t.type.name); }          // e.g. ["fire", "flying"]
function getImage(data)     { return data.sprites.other["official-artwork"].front_default; }
function getStats(data) {                                                          // e.g. { hp: 78, attack: 84, ... }
  const stats = {};
  data.stats.forEach(s => { stats[s.stat.name] = s.base_stat; });
  return stats;
}

// ---------- Doing math on stats ----------

// Finds the highest stat, like { name: "speed", value: 90 }.
function getBestStat(stats) {
  let bestName = "hp";
  for (const name in stats) {
    if (stats[name] > stats[bestName]) bestName = name;
  }
  return { name: bestName, value: stats[bestName] };
}

// Adds up all the stats into one "power" number.
function getTotalPower(stats) {
  return Object.values(stats).reduce((sum, n) => sum + n, 0);
}

// ---------- Formatting ----------
function getTypeColor(type) { return TYPE_COLORS[type] || "#a78bfa"; }
function padNumber(n) { return String(n).padStart(3, "0"); }                       // 25 -> "025"
function ordinal(n) { return ["1ST", "2ND", "3RD", "4TH", "5TH"][n - 1] || n + "TH"; }
function prettyStat(name) { return name.replace("special-", "sp. ").replace("-", " "); }

// Shows a message under the buttons (the page needs an element with id="msg").
function say(text) { document.getElementById("msg").textContent = text; }

// ---------- Building cards ----------

// Turns ONE Pokémon into the HTML for a collector card.
// It needs a pokemon object that looks like:  { id, name, types, image, stats }
// and a rank (1 to 5) for the side of the card.
function makeCardHTML(p, rank) {
  const best = getBestStat(p.stats);
  const total = getTotalPower(p.stats);
  const color1 = getTypeColor(p.types[0]);
  const color2 = getTypeColor(p.types[1] || p.types[0]);
  const shiny = total >= CARD_SETTINGS.holoThreshold ? " holo" : "";

  return `
    <article class="card${shiny}" style="--c1: ${color1}; --c2: ${color2};">
      <div class="main">
        <div class="portrait"><img src="${p.image}" alt="${p.name}"></div>
        <h2 class="name ${p.name.length > 9 ? "long" : ""}">${p.name}</h2>
        <div class="stats">
          <div><small>TOP ${prettyStat(best.name).toUpperCase()}</small><b>${best.value}</b></div>
          <div><small>TOTAL POWER</small><b>${total}</b></div>
        </div>
      </div>
      <div class="rail">
        <span class="vert wrap">${CARD_SETTINGS.title}</span>
        <span class="vert rank">${ordinal(rank)} TOP POKÉMON · ${p.types.join(" / ").toUpperCase()}</span>
        <span class="num">${padNumber(p.id)}</span>
      </div>
    </article>`;
}

// Turns an empty deck slot into HTML (a dashed placeholder box).
function makeEmptySlotHTML(slotNumber) {
  return `<div class="slot">Slot ${slotNumber}: add a Pokémon</div>`;
}

// ---------- Effects ----------

// Cards tilt toward your mouse. Call it once: enableTilt(deckEl)
function enableTilt(container) {
  container.addEventListener("mousemove", e => {
    const card = e.target.closest(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty("--ry", ((x - .5) * 16) + "deg");
    card.style.setProperty("--rx", ((.5 - y) * 16) + "deg");
    card.style.setProperty("--mx", (x * 100) + "%");
    card.style.setProperty("--my", (y * 100) + "%");
  });
  container.addEventListener("mouseout", e => {
    const card = e.target.closest(".card");
    if (card) { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
  });
}
