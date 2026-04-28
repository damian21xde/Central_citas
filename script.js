// ----------------------------
// Función para mostrar secciones
// ----------------------------
function mostrarSeccion(id) {
  document.querySelectorAll('.seccion').forEach(div => div.style.display = 'none');
  document.getElementById(id).style.display = 'block';
}

// ----------------------------
// Datos simulados
// ----------------------------
const pacientes = [{usuario:"pac1", contrasena:"123"}];
const medicos = [{usuario:"med1", contrasena:"abc"}];
const administrador = {usuario:"admin", contrasena:"admin123"};

let citasPaciente = [];

// ----------------------------
// Login
// ----------------------------
function iniciarSesion(event) {
  event.preventDefault();
  const usuario = document.getElementById("usuario").value.trim();
  const contrasena = document.getElementById("contrasena").value.trim();

  for (let p of pacientes) {
    if (p.usuario === usuario && p.contrasena === contrasena) {
      mostrarSeccion('menuPaciente');
      return;
    }
  }
  for (let m of medicos) {
    if (m.usuario === usuario && m.contrasena === contrasena) {
      mostrarSeccion('menuMedico');
      return;
    }
  }
  if (administrador.usuario === usuario && administrador.contrasena === contrasena) {
    mostrarSeccion('menuAdmin');
    return;
  }
  alert("Usuario o contraseña incorrectos.");
}

function cerrarSesion() {
  mostrarSeccion('menu');
}

// ----------------------------
// Registro Paciente
// ----------------------------
function registrarPaciente(event) {
  event.preventDefault();
  const usuario = document.getElementById("usuarioPaciente").value.trim();
  const contrasena = document.getElementById("contrasenaPaciente").value.trim();
  const nombre = document.getElementById("nombrePaciente").value.trim();
  const identificacion = document.getElementById("identificacionPaciente").value.trim();
  const fechaNacimiento = document.getElementById("fechaNacimientoPaciente").value;
  const telefono = document.getElementById("telefonoPaciente").value.trim();

  if (!usuario || !contrasena || !nombre || !identificacion || !fechaNacimiento || !telefono) {
    alert("Todos los campos son obligatorios.");
    return;
  }
    if (!validarContrasena(contrasena)) {
    alert("La contraseña debe tener entre 6 y 10 caracteres, incluir al menos una mayúscula, un número y un signo.");
    return;
  }

  pacientes.push({usuario, contrasena, nombre, identificacion, fechaNacimiento, telefono});
  alert("Paciente registrado correctamente.");
  mostrarSeccion('menu');
}

// ----------------------------
// Registro Médico
// ----------------------------
function registrarMedico(event) {
  event.preventDefault();
  const usuario = document.getElementById("usuarioMedico").value.trim();
  const contrasena = document.getElementById("contrasenaMedico").value.trim();
  const nombre = document.getElementById("nombreMedico").value.trim();
  const identificacion = document.getElementById("identificacionMedico").value.trim();
  const especialidad = document.getElementById("especialidadMedico").value.trim();
  const telefono = document.getElementById("telefono Medico").value.trim();
  const tarjeta  = document.getElementById("tarjeta profesional").value.trim();
  if (!usuario || !contrasena || !nombre || !identificacion || !especialidad || !telefono || tarjeta) {
    alert("Todos los campos son obligatorios.");
    return;
  }
   if (!validarContrasena(contrasena)) {
    alert("La contraseña debe tener entre 6 y 10 caracteres, incluir al menos una mayúscula, un número y un signo.");
    return;
  }


  medicos.push({usuario, contrasena, nombre, identificacion, especialidad, telefono, tarjeta, activo:true, consultorio: Math.floor(Math.random()*100)+1});
  alert("Médico registrado correctamente.");
  mostrarSeccion('menu');
}

// ----------------------------
// Menú Paciente
// ----------------------------
const especialidades = [
  {nombre: "Cardiología"},
  {nombre: "Pediatría"},
  {nombre: "Dermatología"}
];

function verEspecialidades() {
  if (especialidades.length === 0) {
    alert("No hay especialidades disponibles.");
  } else {
    let lista = especialidades.map(e => "- " + e.nombre).join("\n");
    alert("Especialidades disponibles:\n" + lista);
  }
}

function verMedicosDisponibles() {
  if (medicos.length === 0) {
    alert("No hay médicos registrados.");
  } else {
    let lista = medicos.map(m => `${m.nombre} (${m.especialidad})`).join("\n");
    alert("Médicos disponibles:\n" + lista);
  }
}

function verMisCitas() {
  if (citasPaciente.length === 0) {
    alert("No tienes citas registradas.");
  } else {
    let lista = citasPaciente.map(c => `Con ${c.medico} el ${c.fecha} a las ${c.hora}`).join("\n");
    alert("Tus citas:\n" + lista);
  }
}

function cancelarCitaPaciente() {
  if (citasPaciente.length === 0) {
    alert("No tienes citas para cancelar.");
  } else {
    citasPaciente.pop();
    alert("Última cita cancelada.");
  }
}


// Agendar Cita Paciente

function cargarEspecialidades() {
  const select = document.getElementById("especialidadSelect");
  if (!select) return;
  select.innerHTML = "";
  especialidades.forEach(e => {
    const option = document.createElement("option");
    option.value = e.nombre;
    option.textContent = e.nombre;
    select.appendChild(option);
  });
}

document.getElementById("especialidadSelect")?.addEventListener("change", function() {
  const especialidad = this.value;
  const selectMedico = document.getElementById("medicoSelect");
  selectMedico.innerHTML = "";
  medicos.filter(m => m.activo && m.especialidad === especialidad).forEach(m => {
    const option = document.createElement("option");
    option.value = m.usuario;
    option.textContent = `${m.nombre} (Consultorio ${m.consultorio})`;
    selectMedico.appendChild(option);
  });
});

function agendarCitaPaciente(event) {
  event.preventDefault();
  const especialidad = document.getElementById("especialidadSelect").value;
  const medicoUsuario = document.getElementById("medicoSelect").value;
  const fecha = document.getElementById("fechaCita").value;
  const hora = document.getElementById("horaCita").value;

  const fechaObj = new Date(fecha);
  const hoy = new Date();
  if (fechaObj < hoy) {
    alert("La fecha no puede ser anterior a hoy.");
    return;
  }

  const [h, m] = hora.split(":").map(Number);
  if (h < 7 || h > 18 || !(m === 0 || m === 30)) {
    alert("Hora inválida. Debe ser entre 07:00 y 18:00, en intervalos de 30 minutos.");
    return;
  }

  if (citasPaciente.some(c => c.fecha === fecha && c.hora === hora)) {
    alert("Ya tienes otra cita en esa fecha y hora.");
    return;
  }

  const medico = medicos.find(m => m.usuario === medicoUsuario);
  if (!medico) {
    alert("El médico seleccionado no está disponible.");
    return;
  }

  const nuevaCita = {especialidad, medico: medico.nombre, fecha, hora};
  citasPaciente.push(nuevaCita);

  alert(`Cita agendada correctamente con ${medico.nombre} el ${fecha} a las ${hora}.`);
  mostrarSeccion('menuPaciente');
}

// Menú Administrador
// Ver todos los usuarios registrados
function verUsuarios() {
  let listaPacientes = pacientes.map(p => `Paciente: ${p.usuario} - ${p.nombre || ""}`).join("\n");
  let listaMedicos = medicos.map(m => `Médico: ${m.usuario} - ${m.nombre || ""} (${m.especialidad || ""})`).join("\n");

  let mensaje = "Usuarios registrados:\n\n";
  mensaje += listaPacientes ? listaPacientes + "\n\n" : "No hay pacientes registrados.\n\n";
  mensaje += listaMedicos ? listaMedicos : "No hay médicos registrados.";

  alert(mensaje);
}

// Ver todas las citas globales
function verCitasGlobal() {
  if (citasGlobal.length === 0) {
    alert("No hay citas registradas en el sistema.");
  } else {
    let lista = citasGlobal.map(c => `ID: ${c.id} - Paciente: ${c.paciente}, Médico: ${c.medico}, Fecha: ${c.fecha}, Hora: ${c.hora}`).join("\n");
    alert("Citas registradas:\n" + lista);
  }
}

// Cancelar cita por ID (administrador)  FALTA POR MOSTRAR EN INTERFAZ
function cancelarCitaAdmin() {
  if (citasGlobal.length === 0) {
    alert("No hay citas para cancelar.");
    return;
  }

  let lista = citasGlobal.map(c => `ID: ${c.id} - Paciente: ${c.paciente}, Médico: ${c.medico}, Fecha: ${c.fecha}, Hora: ${c.hora}`).join("\n");
  let entrada = prompt("Citas registradas:\n" + lista + "\n\nIngrese el ID de la cita a cancelar:");

  if (!entrada) return;

  const id = parseInt(entrada);
  if (isNaN(id)) {
    alert("ID inválido.");
    return;
  }

  // Remover de global
  let removedFromGlobal = citasGlobal.some(c => c.id === id);
  citasGlobal = citasGlobal.filter(c => c.id !== id);

  // Remover de paciente
  citasPaciente = citasPaciente.filter(c => c.id !== id);

  // Remover de médico
  citasMedico = citasMedico.filter(c => c.id !== id);

  if (removedFromGlobal) {
    alert("Cita cancelada correctamente por el administrador.");
  } else {
    alert("No se encontró la cita con ese ID.");
  }
}
// Inicializar selects al cargar
cargarEspecialidades();