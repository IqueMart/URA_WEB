const fileInput = document.getElementById('fileInput');
const preview = document.getElementById('preview');
const info = document.getElementById('info');
const analyzeBtn = document.getElementById('analyzeBtn');
const documentType = document.getElementById('documentType');
const dniInput = document.getElementById('dni');
const restructBtn = document.getElementById('restructBtn');
let currentFile = null;

// Definir las reglas de código, longitud y caracteres para cada documento.
const documentRules = {
  '1': { name: 'DNI', length: 8, pattern: /^\d+$/, inputMode: 'numeric' },
  '2': { name: 'Pasaporte', length: 9, pattern: /^[a-z\d]+$/i, inputMode: 'text' },
  '3': { name: 'Carné de Extranjería', length: 9, pattern: /^\d+$/, inputMode: 'numeric' },
  '4': { name: 'Cédula de Identidad', length: 8, pattern: /^\d+$/, inputMode: 'numeric' }
};

// Actualizar el campo de documento cuando cambia el tipo seleccionado.
const updateDocumentInput = () => {
  const rule = documentRules[documentType.value];
  dniInput.maxLength = rule.length;
  dniInput.inputMode = rule.inputMode;
  dniInput.placeholder = `Ingrese su N° de ${rule.name}`;
  dniInput.value = dniInput.value
    .replace(rule.inputMode === 'numeric' ? /[^0-9]/g : /[^a-z0-9]/gi, '')
    .slice(0, rule.length);
};

// Escuchar cambios del tipo y del número de documento.
documentType.addEventListener('change', updateDocumentInput);
dniInput.addEventListener('input', updateDocumentInput);
updateDocumentInput();

// Obtener la configuración del tipo de documento seleccionado.
const getSelectedDocument = () => documentRules[documentType.value];

// Mostrar mensajes de error mediante SweetAlert.
const showError = (text) => {
  Swal.fire({
    title: 'Error',
    text,
    icon: 'error',
    confirmButtonColor: '#dc3545'
  });
};

// Comprobar que el número tenga la longitud y el formato requeridos.
const documentNumberIsValid = (rule, number) => (
  number.length === rule.length && rule.pattern.test(number)
);

// Crear el texto descriptivo usado en los mensajes de validación.
const getDocumentLabel = (rule) => `${rule.name.toLowerCase()} (${rule.length} ${rule.length === 1 ? 'carácter' : 'caracteres'})`;

// Cargar y mostrar la imagen seleccionada por el usuario.
fileInput.addEventListener('change', (event) => {
  const file = event.target.files[0];
  if (file) {
    currentFile = file;
    preview.classList.remove('is-valid', 'is-invalid');
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(file);
  }
});

// Verificar el tamaño, formato y dimensiones de la imagen.
analyzeBtn.addEventListener('click', () => {
  if (!currentFile) {
    Swal.fire({
    title: "Error",
    text: "Primero selecciona una imagen.",
    icon: "error",
    confirmButtonColor: "#dc3545" // rojo
    });
    return;
  }

  const sizeKB = (currentFile.size / 1024).toFixed(2);
  const extension = currentFile.name.split('.').pop().toLowerCase();

  // Leer las dimensiones reales de la imagen antes de validarla.
  const img = new Image();
  img.onload = () => {
    const width = img.width;
    const height = img.height;
    const dpi = 96;

    const pesoValido = currentFile.size < 50 * 1024;
    const formatoValido = extension === "jpg" || extension === "jpeg";
    const resolucionValida = (width === 240 && height === 288);
    const fotoValida = pesoValido && formatoValido && resolucionValida;

    // Marcar visualmente la imagen y mostrar el resultado de cada parámetro.
    preview.classList.toggle('is-valid', fotoValida);
    preview.classList.toggle('is-invalid', !fotoValida);

    info.innerHTML = `
      <p><strong>Nombre:</strong> ${currentFile.name}</p>
      <p><strong>Tamaño:</strong> 
        <span class="${pesoValido ? 'ok' : 'error'}">${sizeKB} KB</span>
        ${pesoValido ? '(Correcto)' : '(Debe ser < 50 KB)'}
      </p>
      <p><strong>Formato:</strong> 
        <span class="${formatoValido ? 'ok' : 'error'}">${extension}</span>
        ${formatoValido ? '(Correcto)' : '(Debe ser .jpg)'}
      </p>
      <p><strong>Resolución:</strong> 
        <span class="${resolucionValida ? 'ok' : 'error'}">${width} x ${height}</span>
        ${resolucionValida ? '(Correcto)' : '(Debe ser 240x288)'}
      </p>
    `;
  };
  img.src = URL.createObjectURL(currentFile);
});

// Validar el documento y comenzar la transformación de la imagen.
 restructBtn.addEventListener('click', () => {
    const selectedDocument = getSelectedDocument();
    const documentNumber = dniInput.value.trim();

    if (!currentFile) {
      showError('Primero selecciona una imagen.');
      return;
    }
    if (!documentNumberIsValid(selectedDocument, documentNumber)) {
      showError(`Ingrese un ${getDocumentLabel(selectedDocument)} válido.`);
      return;
    }

    // Solicitar confirmación antes de redimensionar y descargar.
    Swal.fire({
      title: "Confirma tus datos",
      html: `<small><b>Nota:</b> Tu información no se almacena ni se guardará en esta pagina.</small>
      <p><br>El número de ${selectedDocument.name} ingresado es:</p>
             <h3>${documentNumber}</h3>
              <p>¿Es correcto?</p>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí",
      cancelButtonText: "No",
      confirmButtonColor: "#183a79", // azul
      cancelButtonColor: "#dc3545"   // rojo
      
    }).then((result) => {
      if (result.isConfirmed) {
        // Crear una imagen nueva para procesarla en el canvas.
        const img = new Image();
        img.onload = () => {
          // Redimensionar la imagen a las medidas requeridas.
          const canvas = document.createElement('canvas');
          canvas.width = 240;
          canvas.height = 288;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, 240, 288);

          // Reducir la calidad progresivamente hasta cumplir el peso máximo.
          let calidad = 0.9;
          const reducirCalidad = () => {
            canvas.toBlob((blob) => {
              if (blob.size <= 50 * 1024 || calidad <= 0.1) {
                // Descargar el archivo usando el código del documento seleccionado.
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = `${documentType.value}_${documentNumber}.jpg`;
                link.click();

                // Limpiar los controles y el estado después de descargar.
                fileInput.value = "";
                dniInput.value = "";
                preview.src = "";
                preview.style.display = "none";
                info.innerHTML = "";
                currentFile = null;

                Swal.fire({
                title: "Éxito",
                text: "Imagen redimensionada y descargada correctamente.",
                icon: "success",
                confirmButtonColor: "#28a745" // verde
              });
              } else {
                // Intentar nuevamente con una calidad JPEG menor.
                calidad -= 0.1;
                canvas.toBlob(reducirCalidad, 'image/jpeg', calidad);
              }
            }, 'image/jpeg', calidad);
          };

          reducirCalidad();
        };
        img.src = URL.createObjectURL(currentFile);
      } else {
        // Informar que la transformación fue cancelada y conservar los datos.
        Swal.fire({
        title: "Cancelado",
        text: `Puedes corregir tu número de ${selectedDocument.name}.`,
        icon: "info",
        confirmButtonColor: "#183a79" // azul
        });
      }
    });
  // Permitir regresar al inicio desde el elemento de menú disponible.
  document.querySelector('.menu-item').addEventListener('click', () => {
  window.location.href = 'index.html'; // redirige a tu página principal
});
  });