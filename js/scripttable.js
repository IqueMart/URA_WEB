$(document).ready(function() {
  let tabla = $('#tablaResoluciones').DataTable({
    pageLength: 10,
    lengthChange: false,
    order: [], // 🔹 Evita que se ordene automáticamente la primera columna
    language: {
      search: "Buscar:",
      zeroRecords: "No se encontraron resultados",
      info: "Mostrando _START_ a _END_ de _TOTAL_ resoluciones",
      infoEmpty: "Mostrando 0 a 0 de 0 resoluciones",
      infoFiltered: "(filtrado de _MAX_ resoluciones en total)",
      paginate: {
        next: "Siguiente",
        previous: "Anterior"
      }
    },
    columnDefs: [
      { orderable: false, targets: 0 }, // Desactiva orden en PDF
      { orderable: true, targets: 1 }   // Solo permite ordenar por Nombre de Resolución
    ]
  });

   // 🔹 Variables para combinar filtros
  let textoLibre = "";
  let tipoResolucion = "";

  // Buscador libre
  $('#buscar').on('keyup', function() {
    textoLibre = $(this).val();
    aplicarFiltros();
  });

  // Filtro por tipo de resolución
  $('#tipoResolucion').on('change', function() {
    tipoResolucion = $(this).val();
    aplicarFiltros();
  });

  // Función que combina ambos filtros
  function aplicarFiltros() {
    let regex = "";

    // Si hay tipo seleccionado, arma regex que empiece con ese código
    if (tipoResolucion) {
      regex = "^.*" + tipoResolucion + ".*" + textoLibre + ".*$";
      tabla.column(1).search(regex, true, false).draw();
    } else {
      // Si no hay tipo, solo aplica el texto libre
      tabla.column(1).search(textoLibre, false, true).draw();
    }
  }
});



