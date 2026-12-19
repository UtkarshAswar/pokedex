const typeColors = {
  normal: '#A8A878', fire: '#F08030', water: '#6890F0', electric: '#F8D030',
  grass: '#78C850', ice: '#98D8D8', fighting: '#C03028', poison: '#A040A0',
  ground: '#E0C068', flying: '#A890F0', psychic: '#F85888', bug: '#A8B820',
  rock: '#B8A038', ghost: '#705898', dragon: '#7038F8', dark: '#705848',
  steel: '#B8B8D0', fairy: '#EE99AC'
};

// --- SUGGESTION FEATURE ---
let allPokemonNames = [];
const suggestionsList = document.getElementById("suggestionsList");
const inputField = document.getElementById("PokemonName");

// Fetch all names on page load
async function fetchAllPokemonNames() {
  try {
    const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=1300");
    const data = await response.json();
    allPokemonNames = data.results.map(pokemon => pokemon.name);
  } catch (error) {
    console.error("Could not load Pokemon list for suggestions", error);
  }
}
fetchAllPokemonNames();

// Listen for typing
inputField.addEventListener("input", function() {
  const query = this.value.toLowerCase().trim();
  suggestionsList.innerHTML = ""; 
  
  if (!query) {
    suggestionsList.style.display = "none";
    return;
  }
  
  const filteredNames = allPokemonNames.filter(name => name.startsWith(query)).slice(0, 8);
  
  if (filteredNames.length > 0) {
    suggestionsList.style.display = "block";
    
    filteredNames.forEach(name => {
      const li = document.createElement("li");
      li.textContent = name;
      
      li.onclick = function() {
        inputField.value = name; 
        suggestionsList.style.display = "none"; 
        fetchData(); 
      };
      
      suggestionsList.appendChild(li);
    });
  } else {
    suggestionsList.style.display = "none";
  }
});

// Hide suggestions when clicking outside
document.addEventListener("click", function(event) {
  if (event.target !== inputField) {
    suggestionsList.style.display = "none";
  }
});

// --- ENTER KEY LISTENER ---
inputField.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    suggestionsList.style.display = "none"; // Hide suggestions on Enter
    fetchData();
  }
});

// --- MAIN FETCH FUNCTION ---
async function fetchData() {
  try {
    const PokemonName = document.getElementById("PokemonName").value.toLowerCase().trim();
    if (!PokemonName) return; 

    // 1. Fetch Main Data
    const Response = await fetch(`https://pokeapi.co/api/v2/pokemon/${PokemonName}`);
    if (!Response.ok) {
      throw new Error("Could not fetch resource");
    }
    const data = await Response.json();
    
    // Show Card
    document.getElementById("pokemonCard").style.display = "block";

    // 2. Fetch Species Data (for description)
    try {
        const speciesResponse = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${PokemonName}`);
        const speciesData = await speciesResponse.json();
        
        const englishEntry = speciesData.flavor_text_entries.find(entry => entry.language.name === 'en');
        if (englishEntry) {
            const cleanText = englishEntry.flavor_text.replace(/[\n\f\r]/g, " ");
            document.getElementById("descriptionDisplay").textContent = `"${cleanText}"`;
        } else {
            document.getElementById("descriptionDisplay").textContent = "No description available.";
        }
    } catch (err) {
        document.getElementById("descriptionDisplay").textContent = "Description could not be loaded.";
    }

    // 3. Populate Basic Info & Image
    document.getElementById("nameDisplay").textContent = data.name;
    document.getElementById("idDisplay").textContent = `#${data.id.toString().padStart(3, '0')}`;
    
    const highResSprite = data.sprites.other['official-artwork'].front_default || data.sprites.front_default;
    const imageElement = document.getElementById("PokemonSprite");
    imageElement.src = highResSprite;
    imageElement.style.display = "block";

    document.getElementById("heightDisplay").textContent = (data.height / 10).toFixed(1);
    document.getElementById("weightDisplay").textContent = (data.weight / 10).toFixed(1);

    // 4. Populate Types
    const typesContainer = document.getElementById("typesDisplay");
    typesContainer.innerHTML = ''; 
    
    data.types.forEach(typeInfo => {
      const typeName = typeInfo.type.name;
      const badge = document.createElement('span');
      badge.className = 'type-badge';
      badge.textContent = typeName;
      badge.style.backgroundColor = typeColors[typeName] || '#777'; 
      typesContainer.appendChild(badge);
    });

    // 5. Populate Stats
    const statsContainer = document.getElementById("statsDisplay");
    statsContainer.innerHTML = ''; 
    
    data.stats.forEach(stat => {
      const statPercent = Math.min((stat.base_stat / 255) * 100, 100); 
      let statName = stat.stat.name.replace('-', ' ');
      if(statName === 'special attack') statName = 'Sp. Atk';
      if(statName === 'special defense') statName = 'Sp. Def';
      
      const statRow = `
        <div class="stat-row">
          <div class="stat-name">${statName}</div>
          <div class="stat-value">${stat.base_stat}</div>
          <div class="stat-bar-bg">
            <div class="stat-bar-fill" style="width: ${statPercent}%; background: ${getStatColor(stat.base_stat)}"></div>
          </div>
        </div>
      `;
      statsContainer.innerHTML += statRow;
    });

  } catch (error) {
    console.error(error);
    alert("Pokémon not found! Check your spelling.");
    document.getElementById("pokemonCard").style.display = "none";
  }    
}

// Helper for stat colors
function getStatColor(value) {
  if (value < 50) return '#ff4e4e';
  if (value < 90) return '#f5b041';
  return '#4CAF50';
}