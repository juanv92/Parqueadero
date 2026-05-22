// ==========================================
// CONFIGURACIÓN Y CONSTANTES DEL SISTEMA
// ==========================================
const TARIFA_AUTO = 110;
const TARIFA_MOTO = 80;
const DESCUENTO_PICO_Y_PLACA = 0.25;

// Denominaciones disponibles para el cambio (ordenadas de mayor a menor)
const DENOMINACIONES = [50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50];

// ==========================================
// FUNCIONES AUXILIARES
// ==========================================

// Convierte hora en formato "HH:MM" a minutos totales desde las 00:00
function horaAMinutos(horaStr) {
    const partes = horaStr.split(':');
    if (partes.length !== 2) return -1;
    const horas = parseInt(partes[0], 10);
    const minutos = parseInt(partes[1], 10);
    
    if (isNaN(horas) || isNaN(minutos)) return -1;
    return (horas * 60) + minutos;
}

// Valida si la hora está dentro del rango permitido (6:00 am a 11:30 pm)
function esHoraValida(minutos) {
    const minInicio = horaAMinutos("06:00");
    const minFin = horaAMinutos("23:30");
    return minutos >= minInicio && minutos <= minFin;
}

// Redondea el valor hacia arriba al múltiplo de 50 más cercano
function redondearMultiplo50(valor) {
    return Math.ceil(valor / 50) * 50;
}

// ==========================================
// FUNCIÓN PRINCIPAL DEL PARQUEADERO
// ==========================================
function procesarParqueadero(datos) {
    console.log("--- PROCESANDO SERVICIO DE PARQUEADERO ---");

    // 1. VALIDACIÓN DE ENTRADAS
    // Tipo de vehículo
    const tipo = datos.tipoVehiculo.toLowerCase();
    if (tipo !== 'automóvil' && tipo !== 'automovil' && tipo !== 'moto') {
        return "Error: Tipo de vehículo no válido (Debe ser Automóvil o Moto).";
    }

    // Placa
    const placa = datos.placa.trim().toUpperCase();
    if (placa === "") return "Error: La placa no puede estar vacía.";

    // Horas
    const minIngreso = horaAMinutos(datos.horaIngreso);
    const minSalida = horaAMinutos(datos.horaSalida);

    if (minIngreso === -1 || minSalida === -1) {
        return "Error: El formato de hora debe ser HH:MM (ej. 08:30, 17:45).";
    }

    if (!esHoraValida(minIngreso) || !esHoraValida(minSalida)) {
        return "Error: El horario del parqueadero es de 06:00 a 23:30.";
    }

    if (minSalida < minIngreso) {
        return "Error: La hora de salida no puede ser menor a la hora de ingreso.";
    }

    // 2. CÁLCULO DEL TIEMPO
    const tiempoTotalMinutos = minSalida - minIngreso;

    // 3. CÁLCULO DEL VALOR BASE
    let tarifaPorMinuto = (tipo === 'moto') ? TARIFA_MOTO : TARIFA_AUTO;
    let valorBase = tiempoTotalMinutos * tarifaPorMinuto;

    // 4. APLICACIÓN DE DESCUENTO (Solo autos con Pico y Placa)
    let descuento = 0;
    if ((tipo === 'automóvil' || tipo === 'automovil') && datos.tienePicoYPlaca) {
        // Extraer último dígito de la placa usando Regex
        const digitos = placa.match(/\d/g);
        if (digitos) {
            const ultimoDigito = parseInt(digitos[digitos.length - 1], 10);
            // El ejercicio simula que si tiene restricción hoy, se aplica el 25%
            descuento = valorBase * DESCUENTO_PICO_Y_PLACA;
            console.log(`> Descuento aplicado por Pico y Placa (Último dígito: ${ultimoDigito}): -$${descuento}`);
        }
    }

    let valorConDescuento = valorBase - descuento;

    // 5. AJUSTE A MÚLTIPLOS DE 50 (A favor del parqueadero)
    const valorCobrar = redondearMultiplo50(valorConDescuento);

    // 6. PROCESAMIENTO DEL PAGO Y CAMBIO
    const dineroRecibido = datos.dineroIngresado;
    if (dineroRecibido < valorCobrar) {
        return `Error: Dinero insuficiente. El valor a pagar es $${valorCobrar} y se ingresó $${dineroRecibido}.`;
    }

    let cambioTotal = dineroRecibido - valorCobrar;
    let cambioRestante = cambioTotal;
    let desgloseCambio = {};

    // Algoritmo voraz (Greedy) para desglosar el cambio
    for (let denom of DENOMINACIONES) {
        if (cambioRestante >= denom) {
            const cantidad = Math.floor(cambioRestante / denom);
            desgloseCambio[denom] = cantidad;
            cambioRestante %= denom;
        }
    }

    // ==========================================
    // IMPRESIÓN DEL RECIBO / RESULTADO
    // ==========================================
    console.log(`Placa: ${placa}`);
    console.log(`Vehículo: ${tipo.toUpperCase()}`);
    console.log(`Tiempo estacionado: ${tiempoTotalMinutos} minutos`);
    console.log(`Valor Base: $${valorBase}`);
    if (descuento > 0) console.log(`Descuento (25%): $${descuento}`);
    console.log(`Total a Pagar (Ajustado): $${valorCobrar}`);
    console.log(`Dinero Recibido: $${dineroRecibido}`);
    console.log(`Cambio Total: $${cambioTotal}`);
    console.log("\nDesglose del Cambio:");
    
    for (let [billete, cantidad] of Object.entries(desgloseCambio)) {
        const tipoEfectivo = parseInt(billete) >= 1000 ? "Billete(s)" : "Moneda(s)";
        console.log(`- ${cantidad} ${tipoEfectivo} de $${billete}`);
    }
    
    return "\n¡Transacción exitosa!";
}

// ==========================================
// PRUEBAS DEL SISTEMA
// ==========================================

// Caso de ejemplo: Automóvil, 103 minutos (ej: 08:00 a 09:43), con Pico y Placa
// Valor base: 103 * 110 = 11.330. Descuento 25% = 2.832,5. Neto = 8.497,5. Redondeo 50 = 8.500.
const casoPrueba1 = {
    tipoVehiculo: "Automóvil",
    placa: "ABC-123",
    horaIngreso: "08:00",
    horaSalida: "09:43",
    tienePicoYPlaca: true, // Simula que hoy coincide con su restricción
    dineroIngresado: 50000
};

procesarParqueadero(casoPrueba1);