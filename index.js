const montoInput = document.getElementById("monto");
const origenSelect = document.getElementById("origen");
const destinoSelect = document.getElementById("destino");
const btnConvertir = document.getElementById("btnConvertir");
const resultadoDiv = document.getElementById("resultado");
const historialUl = document.getElementById("historial");

let cotizaciones = [];
let historial = [];

fetch("./data.json")
    .then(res => res.json())
    .then(data => {
        cotizaciones = data.monedas;
    })
    .catch(() => {
        resultadoDiv.classList.remove("d-none");
        resultadoDiv.textContent = "Error al cargar cotizaciones";
    });

btnConvertir.addEventListener("click", () => {
    const monto = Number(montoInput.value);
    const origen = origenSelect.value;
    const destino = destinoSelect.value;

    if (monto <= 0 || isNaN(monto)) return;

    const resultado = convertirMoneda(monto, origen, destino);

    resultadoDiv.classList.remove("d-none");
    resultadoDiv.textContent = `${monto} ${origen} = ${resultado.toFixed(2)} ${destino}`;

    guardarEnHistorial(monto, origen, destino, resultado);
    renderizarHistorial();
});

function convertirMoneda(monto, origen, destino) {
    if (origen === destino) return monto;

    const monedaOrigen = cotizaciones.find(m => m.codigo === origen);
    const monedaDestino = cotizaciones.find(m => m.codigo === destino);

    if (origen === "ARS") {
        return monto / monedaDestino.valor;
    }

    if (destino === "ARS") {
        return monto * monedaOrigen.valor;
    }

    const montoEnARS = monto * monedaOrigen.valor;
    return montoEnARS / monedaDestino.valor;
}

function guardarEnHistorial(monto, origen, destino, resultado) {
    const operacion = {
        fecha: new Date().toLocaleString(),
        monto,
        origen,
        destino,
        resultado: resultado.toFixed(2)
    };

    historial.unshift(operacion); 
}

function renderizarHistorial() {
    historialUl.innerHTML = "";

    historial.forEach(op => {
        const li = document.createElement("li");
        li.className = "list-group-item";
        li.textContent = `${op.fecha} → ${op.monto} ${op.origen} = ${op.resultado} ${op.destino}`;
        historialUl.appendChild(li);
    });
}
