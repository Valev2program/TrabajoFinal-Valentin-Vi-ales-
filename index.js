const montoInput = document.getElementById("monto");
const monedaOrigenSelect = document.getElementById("origen");
const monedaDestinoSelect = document.getElementById("destino");
const botonConvertir = document.getElementById("btnConvertir");
const resultadoDiv = document.getElementById("resultado");
const listaHistorial = document.getElementById("historial");
const botonLimpiar = document.getElementById("btnlimpiar");
const loader = document.getElementById("loader");

let cotizaciones = [];
let historial = JSON.parse(localStorage.getItem("historialConversiones")) || [];

// Loader Carga de cotizaciones
loader.classList.remove("d-none");

fetch("./data.json")
  .then(respuesta => {
    if (!respuesta.ok) {
      throw new Error("No se pudieron cargar las cotizaciones");
    }
    return respuesta.json();
  })
  .then(datos => {
    cotizaciones = datos.monedas;
    mostrarHistorial();
  })
  .catch(() => {
    mostrarError("Hubo un problema al cargar los datos. Intentá recargar la página.");
  })
  .finally(() => {
    loader.classList.add("d-none");
  });

// Evento de connversión
botonConvertir.addEventListener("click", () => {
  const monto = Number(montoInput.value);
  const origen = monedaOrigenSelect.value;
  const destino = monedaDestinoSelect.value;

  if (!monto || monto <= 0) {
    mostrarError("Ingresá un monto mayor a cero.");
    return;
  }

  const resultado = calcularConversion(monto, origen, destino);

  if (!resultado) {
    mostrarError("No se pudo realizar la conversión.");
    return;
  }

  resultadoDiv.classList.remove("d-none", "alert-danger");
  resultadoDiv.classList.add("alert-secondary");
  resultadoDiv.innerHTML = `
    <strong>${resultado.montoOriginal} ${resultado.origen}</strong> →
    <strong>${resultado.resultado.toFixed(2)} ${resultado.destino}</strong><br>
    Cotización usada: 1 ${resultado.destino} = ${resultado.tasaUsada} ARS
  `;

  guardarOperacion(resultado);
  mostrarHistorial();

  Swal.fire({
    toast: true,
    position: "top-end",
    icon: "success",
    title: "Conversión realizada",
    showConfirmButton: false,
    timer: 2000,
    timerProgressBar: true
  });
});

// Confirmación antes de borrar historial
botonLimpiar.addEventListener("click", () => {
  Swal.fire({
    title: "¿Borrar historial?",
    text: "Se eliminarán todas las conversiones guardadas.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, borrar",
    cancelButtonText: "Cancelar"
  }).then(resultado => {
    if (resultado.isConfirmed) {
      historial = [];
      localStorage.removeItem("historialConversiones");
      mostrarHistorial();

      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title: "Historial eliminado",
        showConfirmButton: false,
        timer: 2000
      });
    }
  });
});

// Calcula la conversión entre monedas
function calcularConversion(monto, origen, destino) {
  if (origen === destino) {
    return {
      montoOriginal: monto,
      origen,
      destino,
      resultado: monto,
      tasaUsada: 1
    };
  }

  const monedaOrigen = cotizaciones.find(moneda => moneda.codigo === origen);
  const monedaDestino = cotizaciones.find(moneda => moneda.codigo === destino);

  if (!monedaOrigen || !monedaDestino) return null;

  let resultado;
  let tasaUsada;

  if (origen === "ARS") {
    resultado = monto / monedaDestino.valor;
    tasaUsada = monedaDestino.valor;
  } else if (destino === "ARS") {
    resultado = monto * monedaOrigen.valor;
    tasaUsada = monedaOrigen.valor;
  } else {
    const montoEnPesos = monto * monedaOrigen.valor;
    resultado = montoEnPesos / monedaDestino.valor;
    tasaUsada = monedaDestino.valor;
  }

  return {
    montoOriginal: monto,
    origen,
    destino,
    resultado,
    tasaUsada
  };
}

// LocalStorage
function guardarOperacion(datos) {
  const registro = {
    fecha: new Date().toLocaleString("es-AR"),
    ...datos,
    resultado: datos.resultado.toFixed(2)
  };

  historial.unshift(registro);
  localStorage.setItem("historialConversiones", JSON.stringify(historial));
}

// Renderiza el historial en pantalla
function mostrarHistorial() {
  listaHistorial.innerHTML = "";

  historial.forEach(op => {
    const li = document.createElement("li");
    li.className = "list-group-item";
    li.textContent = `${op.fecha} → ${op.montoOriginal} ${op.origen} = ${op.resultado} ${op.destino}`;
    listaHistorial.appendChild(li);
  });
}

// Mensaje de error
function mostrarError(mensaje) {
  resultadoDiv.classList.remove("d-none", "alert-secondary");
  resultadoDiv.classList.add("alert-danger");
  resultadoDiv.textContent = mensaje;
}