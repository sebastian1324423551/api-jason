let datosAPI = {};
let urlBase = "https://jsonplaceholder.typicode.com/users/";

const traducciones = {
  'id': 'ID', 'name': 'Nombre', 'username': 'Nombre de usuario', 'email': 'Correo electrónico',
  'address.street': 'Dirección - Calle', 'address.suite': 'Dirección - Suite/Apto', 
  'address.city': 'Dirección - Ciudad', 'address.zipcode': 'Dirección - Código postal',
  'address.geo.lat': 'Dirección - Latitud', 'address.geo.lng': 'Dirección - Longitud',
  'phone': 'Teléfono', 'website': 'Sitio web', 'company.name': 'Compañía - Nombre',
  'company.catchPhrase': 'Compañía - Eslogan', 'company.bs': 'Compañía - Descripción'
};

document.getElementById('apiUrl').addEventListener('change', function() {
  urlBase = this.value;
});

async function obtenerDatos() {
  const userId = document.getElementById('userId').value;
  const url = urlBase + userId;
  datosOriginales.textContent = "Obteniendo datos del usuario " + userId + "...";
  
  try {
    const respuesta = await fetch(url);
    
    if (!respuesta.ok) {
      if (respuesta.status === 404) {
        throw new Error(`Usuario con ID ${userId} no encontrado`);
      } else {
        throw new Error(`Error HTTP: ${respuesta.status}`);
      }
    }
    
    datosAPI = await respuesta.json();
    datosOriginales.textContent = JSON.stringify(datosAPI, null, 2);
    datosModificados.textContent = JSON.stringify(datosAPI, null, 2);
    cargarClaves(datosAPI);
  } catch (error) {
    datosOriginales.textContent = "Error: " + error.message;
    datosModificados.textContent = "No se pudieron cargar datos del servidor";
  }
}

async function obtenerTodosUsuarios() {
  datosOriginales.textContent = "Obteniendo todos los usuarios...";
  
  try {
    const respuesta = await fetch(urlBase);
    const usuarios = await respuesta.json();
    datosOriginales.textContent = JSON.stringify(usuarios, null, 2);
    datosModificados.textContent = "Carga múltiple - selecciona un usuario individual para modificar";
    alert(`Se cargaron ${usuarios.length} usuarios. Para modificar, selecciona un usuario individual.`);
  } catch (error) {
    datosOriginales.textContent = "Error: " + error.message;
  }
}

function cargarUsuario() {
  const userId = document.getElementById('userId').value;
  if (!userId || userId < 1) {
    alert("Por favor, ingresa un ID válido (mayor o igual a 1)");
    return;
  }
  obtenerDatos();
}

function cargarUsuarioAleatorio() {
  const maxUsers = 10;
  const randomId = Math.floor(Math.random() * maxUsers) + 1;
  document.getElementById('userId').value = randomId;
  obtenerDatos();
}

function cargarClaves(obj) {
  const select = document.getElementById('selectClave');
  select.innerHTML = '<option value="">-- Selecciona un campo --</option>';
  const claves = [];
  
  function extraer(objeto, ruta = '') {
    for (let key in objeto) {
      const nuevaRuta = ruta ? `${ruta}.${key}` : key;
      const valor = objeto[key];
      
      if (valor !== null && typeof valor === 'object' && !Array.isArray(valor)) {
        extraer(valor, nuevaRuta);
      } else {
        claves.push(nuevaRuta);
      }
    }
  }
  
  extraer(obj);
  
  claves.forEach(clave => {
    const option = document.createElement('option');
    option.value = clave;
    option.textContent = traducciones[clave] || clave;
    select.appendChild(option);
  });
}

function modificarDato() {
  const clave = selectClave.value;
  let valor = inputValor.value;

  if (!clave || !valor) {
    alert("Completa todos los campos");
    return;
  }

  if (selectTipo.value === "number") valor = Number(valor);
  else if (selectTipo.value === "boolean") valor = valor.toLowerCase() === "true";

  const rutas = clave.split('.');
  let obj = datosAPI;
  for (let i = 0; i < rutas.length - 1; i++) obj = obj[rutas[i]];
  obj[rutas[rutas.length - 1]] = valor;
  
  datosModificados.textContent = JSON.stringify(datosAPI, null, 2);
}

function resetearDatos() {
  obtenerDatos();
}

obtenerDatos();
