
document.addEventListener("DOMContentLoaded", () => {
    main()
})

async function getPokemons(url) {
    while (1) {
        try {
            let pokemons = await (await fetch(url + "pokemons")).json()
            return pokemons
        } catch (error) {
            console.warn("No se puedieron obtener los datos de los pokemons, verifica la conexion con el servidor e intentalo de vuelta: " + error)
            console.info("Reintentando conexion en 2s...")
            await sleep(2000)
        }
    }
}

function searchPokemon(pokemonData, name) {
    return pokemonData.find(pokemon => 
        String(pokemon["nombre"]).toLowerCase() == String(name).toLowerCase()
    );
}

function sleep(time) {
    return new Promise((resolve) => setTimeout(resolve, time));
}

function populateSelectors(selectors, pokemons) {
    selectors.forEach(selector => {
        selector.innerHTML = "<option value='none'>???</option>"
        pokemons.forEach(pokemon => {
            let name = String(pokemon["nombre"])
            selector.innerHTML = selector.innerHTML + "<option value='" + name.toLowerCase() + "'>" + name + "</option>" // TODO: Reemplazar por document.createElement
        });
    });
}

function addSelectorEvents(selectors, images, pokemons, defaultUrl) {
    selectors.forEach(selector => {
        selector.addEventListener("change", () => {
            let index = selectors.indexOf(selector)
            let pokemon = searchPokemon(pokemons, selector.value)
            
            if (pokemon) {
                images[index].setAttribute("src", pokemon["urlImagen"])
            } else {
                image[index].setAttribute("src", defaultUrl)
            }
        })
    });
}

function addInfoEvents(buttons, pokemons) {
    let popup = document.getElementById("popup")
    let name = document.getElementById("name")
    let image = document.getElementById("infoImage")
    let id = document.getElementById("id")
    let health = document.getElementById("health")
    let damage = document.getElementById("damage")
    let type = document.getElementById("type")
    let trainer = document.getElementById("trainer")

    let closeBtn = document.getElementById("closeBtn")
    closeBtn.addEventListener("click", () => {
        popup.style.display = "none"
    })

    buttons.forEach(button => {
        button.addEventListener("click", () => {
            let selector = document.getElementById("pokemonSelect" + button.value)
            let pokemon = searchPokemon(pokemons, selector.value)

            if (!pokemon) {return}
            
            popup.style.display = "flex"
            name.textContent = pokemon["nombre"]
            image.setAttribute("src", pokemon["urlImagen"])
            id.textContent = "ID: "+ pokemon["id"]
            health.textContent = "Vida: "+ pokemon["vidaBase"]
            damage.textContent = "Daño: "+ pokemon["ataqueBase"]
            type.textContent = "Tipo: "+ pokemon["tipo"]
            trainer.textContent = "Entrenador: " + pokemon["trainer"]["nombre"]
        })
    });
}

function fight(pokemon1, pokemon2) {
    let health1 = pokemon1["vidaBase"]
    let health2 = pokemon2["vidaBase"]

    let damage1 = pokemon1["ataqueBase"]
    let damage2 = pokemon2["ataqueBase"]

    while (health1 > 0 & health2 > 0) {
        health1 -= damage2
        health2 -= damage1
    }

    if (health1 === health2) {
        return "¡Hubo un empate!"
    } else if(health1 > health2) {
        return "El ganador es: " + pokemon1["nombre"]
    } else {
        return "El ganador es: " + pokemon2["nombre"]
    }
}

async function main() {
    const ApiUrl = "http://localhost:8080/api/"
    const defaultImageURL = "./Images/who.jpg"

    const selector1 = document.getElementById("pokemonSelect1")
    const selector2 = document.getElementById("pokemonSelect2")

    const image1 = document.getElementById("pokemonImage1")
    const image2 = document.getElementById("pokemonImage2")

    const fightBtn = document.getElementById("fightButton")

    const result = document.getElementById("result")

    const info1 = document.getElementById("info1")
    const info2 = document.getElementById("info2")

    if (!selector1 || !selector2 || !image1 || !image2 || !fightBtn || !result || !info1 || !info2) {
        console.error("Elementos HTML no encontrados")
    }
    
    let pokemons = await getPokemons(ApiUrl)

    populateSelectors([selector1, selector2], pokemons)

    addSelectorEvents([selector1, selector2], [image1, image2], pokemons, defaultImageURL)

    addInfoEvents([info1, info2], pokemons)

    fightBtn.addEventListener("click", () => {
        let pokemon1 = searchPokemon(pokemons, selector1.value);
        let pokemon2 = searchPokemon(pokemons, selector2.value);

        if (!pokemon1 || !pokemon2) {
            return
        }

        result.textContent = fight(pokemon1, pokemon2)
    });
}