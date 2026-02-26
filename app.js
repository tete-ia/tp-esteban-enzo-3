
const estado = {
  heroes: [],
  apiPersonajes: [],
  cargando: false,
  error: null
}

// CLASE HEROE

class Heroe {
  constructor(nombre, tipo, nivel, habilidades = []) {
    this.id = Date.now() + Math.random()
    this.nombre = nombre
    this.tipo = tipo
    this.nivel = nivel
    this.habilidades = habilidades
    this.fechaCreacion = new Date()
  }

  subirNivel() {
    this.nivel++
  }

  aprenderHabilidad(nueva) {
    this.habilidades.push(nueva)
  }
}

// GESTOR LOCALSTORAGE

class GestorHeroes {

  guardarHeroe(heroe){
    estado.heroes.push(heroe)
    localStorage.setItem("heroes", JSON.stringify(estado.heroes))
  }

  obtenerHeroes(){
    const datos = JSON.parse(localStorage.getItem("heroes")) || []
    return datos.map(h => Object.assign(new Heroe(), h))
  }

  eliminarHeroe(id){
    estado.heroes = estado.heroes.filter(h => h.id != id)
    localStorage.setItem("heroes", JSON.stringify(estado.heroes))
  }

  actualizar(){
    localStorage.setItem("heroes", JSON.stringify(estado.heroes))
  }
}

const gestor = new GestorHeroes()
estado.heroes = gestor.obtenerHeroes()

// RENDER

function render(){

  const lista = document.getElementById("listaHeroes")
  lista.innerHTML = ""

  estado.heroes.forEach(heroe => {
    lista.innerHTML += `
      <div class="tarjeta">
        <h3>${heroe.nombre} (${heroe.tipo})</h3>
        <p>Nivel: ${heroe.nivel}</p>
        <p>Habilidades: ${heroe.habilidades.join(", ")}</p>
        <div class="botones">
          <button data-id="${heroe.id}" class="subir">Subir Nivel</button>
          <button data-id="${heroe.id}" class="eliminar">Eliminar</button>
        </div>
      </div>
    `
  })

  renderAPI()
}

function renderAPI(){

  const cont = document.getElementById("apiPersonajes")
  cont.innerHTML = ""

  if(estado.cargando){
    cont.innerHTML = "<p>Cargando Pokémon...</p>"
    return
  }

  if(estado.error){
    cont.innerHTML = "<p>Error al cargar API</p>"
    return
  }

  estado.apiPersonajes.forEach(p => {
    cont.innerHTML += `
      <div class="api-card">
        <h3>${p.name}</h3>
        <img src="${p.image}">
        <button onclick="importarPokemon('${p.name}')">Importar como Héroe</button>
      </div>
    `
  })
}

 
// EVENTOS

document.getElementById("formHeroe").addEventListener("submit", e => {
  e.preventDefault()

  const nombre = document.getElementById("nombre").value
  const tipo = document.getElementById("tipo").value
  const nivel = parseInt(document.getElementById("nivel").value)
  const habilidades = document.getElementById("habilidades").value
    .split(",")
    .map(h => h.trim())
    .filter(h => h)

  const nuevo = new Heroe(nombre, tipo, nivel, habilidades)

  gestor.guardarHeroe(nuevo)
  render()
  e.target.reset()
})

document.getElementById("listaHeroes").addEventListener("click", e => {

  const id = e.target.dataset.id

  if(e.target.classList.contains("subir")){
    const heroe = estado.heroes.find(h => h.id == id)
    heroe.subirNivel()
    gestor.actualizar()
    render()
  }

  if(e.target.classList.contains("eliminar")){
    gestor.eliminarHeroe(id)
    render()
  }

})

// FETCH POKEAPI

async function cargarPokemon(){

  estado.cargando = true
  render()

  try{
    const res = await fetch("https://pokeapi.co/api/v2/pokemon?limit=3")
    const data = await res.json()

    const detalles = await Promise.all(
      data.results.map(p => fetch(p.url).then(r => r.json()))
    )

    estado.apiPersonajes = detalles.map(p => ({
      name: p.name,
      image: p.sprites.front_default
    }))

  }catch(error){
    estado.error = true
  }

  estado.cargando = false
  render()
}

function importarPokemon(nombre){
  const nuevo = new Heroe(nombre, "Criatura", 1, ["Ataque especial"])
  gestor.guardarHeroe(nuevo)
  render()
}

// INIT

render()
cargarPokemon()