
let fights = [];
let category = "all";

const list = document.getElementById("fight-list");
const search = document.getElementById("search");

async function loadFights() {
  try {
    const response = await fetch("data/fights.json");
    if (!response.ok) throw new Error("Could not load fights");
    fights = await response.json();
    renderFights();
  } catch (error) {
    list.innerHTML = "<p>Unable to load the fight catalogue.</p>";
  }
}

function renderFights() {
  const query = search.value.toLowerCase();

  const filtered = fights.filter(fight => {
    const matchesCategory =
      category === "all" || fight.category === category;

    const text = [
      fight.title, fight.event, fight.promotion, fight.category
    ].join(" ").toLowerCase();

    return matchesCategory && text.includes(query);
  });

  list.innerHTML = "";

  if (!filtered.length) {
    list.innerHTML = "<p>No fights found.</p>";
    return;
  }

  filtered.forEach(fight => {
    const card = document.createElement("article");
    card.className = "fight";

    const img = document.createElement("img");
    img.src = fight.thumbnail || "";
    img.alt = fight.title;
    img.loading = "lazy";

    const info = document.createElement("div");
    info.className = "fight-info";

    const tag = document.createElement("div");
    tag.className = "tag";
    tag.textContent = fight.category;

    const title = document.createElement("h3");
    title.textContent = fight.title;

    const details = document.createElement("p");
    details.textContent =
      `${fight.promotion} · ${fight.event || ""} · ${fight.date || ""}`;

    info.append(tag, title, details);
    card.append(img, info);

    card.addEventListener("click", () => playFight(fight));
    list.appendChild(card);
  });
}

function playFight(fight) {
  if (!fight.videoId) {
    window.open(fight.url, "_blank", "noopener");
    return;
  }

  const player = document.getElementById("player");
  const video = document.getElementById("video");

  document.getElementById("player-title").textContent = fight.title;

  video.src =
    `https://www.youtube-nocookie.com/embed/${encodeURIComponent(fight.videoId)}`;

  document.getElementById("original-link").href = fight.url;
  player.classList.remove("hidden");
  player.scrollIntoView({ behavior: "smooth" });
}

function closePlayer() {
  document.getElementById("video").src = "";
  document.getElementById("player").classList.add("hidden");
}

document.getElementById("close-player")
  .addEventListener("click", closePlayer);

search.addEventListener("input", renderFights);

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    category = button.dataset.category;

    document.querySelectorAll("[data-category]")
      .forEach(b => b.classList.remove("active"));

    button.classList.add("active");
    renderFights();
  });
});

loadFights();
