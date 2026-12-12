// variables
const pokemonWrapper = document.getElementById("pokemonWrapper");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const pageNum = document.getElementById("pageNum");
const scrollDown = document.getElementById("scrollDown");
const scrollTop = document.getElementById("scrollTop");
const headerDiv = document.querySelector(".headerDiv");
const mainDiv = document.querySelector(".mainDiv");
const heroCard = document.querySelector(".hero-card");

const searchForm = document.querySelector(".search-bar");
const searchInput = document.querySelector(".search-bar input");

scrollDown.addEventListener("click", () => {
  headerDiv.classList.add("scrolled");
});
scrollTop.addEventListener("click", () => {
  headerDiv.classList.remove("scrolled");
});

async function searchPokemon(query) {
  const searchT = query.trim().toLowerCase();
  console.log(searchT);
  if (!searchT) {
    fetchPokemonPage(1);
    return;
  }

  try {
    pokemonWrapper.innerHTML = "Searching Pokemon...";

    const response = await fetch(
      `${baseAPI}pokemon/${encodeURIComponent(searchT)}`,
    );

    if (!response.ok) {
      throw new Error("Pokemon not found");
    }

    const pokemon = await response.json();
    pokemonWrapper.innerHTML = "";

    const card = generateCard(pokemon);
    pokemonWrapper.appendChild(card);

    pageNum.textContent = "Search Result";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
  } catch (error) {
    pokemonWrapper.innerHTML = `<p class = "noRes"> No pokemon found.</p>`;

    pageNum.textContent = "No results";
    prevBtn.disabled = true;
    nextBtn.disabled = true;
  }
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = searchInput.value;
  searchPokemon(query);
});

searchInput.addEventListener("input", () => {
  if (searchInput.value.trim() === "") {
    fetchPokemonPage(1);
  }
});

// api function
const baseAPI = `https://pokeapi.co/api/v2/`;
let curr = 1;
let totalPokemon = 0;
const limit = 40;

async function fetchRandomPokemon() {
  const num = Math.floor(Math.random() * 1000) + 1;
  heroCard.innerHTML = "";
  try {
    const response = await fetch(`${baseAPI}pokemon/${num}`);
    if (!response.ok) {
      throw new Error("Failed to catch any pokemon, try again...");
    }
    const data = await response.json();
    const card = generateCard(data);
    heroCard.append(card);
  } catch (error) {
    console.error(error);
  }
}
fetchRandomPokemon(2);
async function fetchPokemonPage(page = 1) {
  try {
    pokemonWrapper.innerHTML = `Loading...`;
    const offset = (page - 1) * limit;
    const response = await fetch(
      `${baseAPI}pokemon?limit=${limit}&offset=${offset}`,
    );
    if (!response.ok) {
      throw new Error("Failed to catch any pokemon, try again...");
    }
    const data = await response.json();
    totalPokemon = data.count;
    curr = page;
    const pokemonData = await Promise.all(
      data.results.map(async (pokemon) => {
        const response = await fetch(pokemon.url);
        if (!response.ok) {
          throw new Error(`Failed to catch ${pokemon.name}`);
        }
        return response.json();
      }),
    );
    pokemonWrapper.innerHTML = "";
    pokemonData.forEach((pokemon) => {
      const card = generateCard(pokemon);
      pokemonWrapper.appendChild(card);
    });
    loadPage();
  } catch (error) {
    console.error(error);
    pokemonWrapper.innerHTML = `<p>Data not found</p>`;
  }
}
function loadPage() {
  const totalPage = Math.ceil(totalPokemon / limit);
  pageNum.textContent = `Page ${curr} of ${totalPage}`;
  prevBtn.disabled = curr === 1;
  nextBtn.disabled = curr === totalPage;
}
prevBtn.addEventListener("click", () => {
  if (curr > 1) {
    fetchPokemonPage(curr - 1);
  }
});
nextBtn.addEventListener("click", () => {
  const totalPage = Math.ceil(totalPokemon / limit);
  if (curr < totalPage) {
    fetchPokemonPage(curr + 1);
  }
});
function numZero(num) {
  if (num < 10) {
    num = `00${num}`;
    return num;
  } else if (num < 100) {
    num = `0${num}`;
    return num;
  }
  return num;
}
function generateCard(poke) {
  const artwork = `${poke?.sprites?.other?.["official-artwork"]?.front_default}`;
  const artwork2 = `${poke?.sprites?.other?.["official-artwork"]?.front_shiny}`;
  const hover = artwork2 ? artwork2 : artwork;
  let pokemonCard = document.createElement("div");
  pokemonCard.classList.add("pokemon-card");

  let pokeId = numZero(poke.id);
  pokemonCard.dataset.id = `${pokeId}`;

  let pokeTypes = poke?.types;

  pokemonCard.innerHTML = `
    <div class="card-header">
    <div class="pokemon-name">${poke.name}</div>
        <div class="card-id">${pokeId}</div>
    </div>
    <div class="pokemon-image">
    <img class="pokemonArtwork" src=${artwork}>
    <img class="pokemonHover" src=${hover}>
    </div>
   <div class="card-footer">
        <div class="tags">
            <div class="tag">
            ${poke?.types?.[0]?.type.name}
            </div>
            ${
              pokeTypes.length > 1
                ? `
              <div class="tag">
              ${poke?.types?.[1]?.type.name}
              </div>
              `
                : ""
            }
        </div>
    </div>
  `;
  return pokemonCard;
}
fetchPokemonPage();
