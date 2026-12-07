// Unidad de Registros Académicos — interacciones de la interfaz
(function () {
  "use strict";

  var navToggle = document.getElementById("navToggle");
  var primaryNav = document.getElementById("primaryNav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = primaryNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute(
        "aria-label",
        isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación"
      );
    });

    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Abrir menú de navegación");
      });
    });
  }

  var revealSections = document.querySelectorAll(".reveal-section");

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          sectionObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: "0px 0px -8% 0px"
    });

    revealSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  } else {
    revealSections.forEach(function (section) {
      section.classList.add("is-visible");
    });
  }

  // Permite abrir/cerrar tarjetas de "Atenciones" con teclado o toque
  document.querySelectorAll(".atencion-card").forEach(function (card) {
    card.setAttribute("tabindex", "0");
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        card.classList.toggle("is-active");
      }
    });
  });

  var comunicadoLinks = document.querySelectorAll('.comunicado-link[data-image]');
  var previewContainer = document.querySelector('.comunicado-preview');
  var previewImage = document.querySelector('.comunicado-preview img');
  var previewTitle = document.querySelector('.preview-title');
  var previewCopy = document.querySelector('.preview-copy');
  var previewBtn = document.querySelector('.preview-btn');
  var autoRotateInterval = null;
  var currentIndex = 0;

  function selectComunicado(link, shouldScroll) {
    if (!link) return;
    if (typeof shouldScroll === 'undefined') shouldScroll = false;

    comunicadoLinks.forEach(function (item) {
      item.classList.remove('is-active');
    });

    link.classList.add('is-active');
    currentIndex = Array.prototype.indexOf.call(comunicadoLinks, link);

    previewContainer.classList.add('is-updating');

    setTimeout(function () {
      var imageSrc = link.getAttribute('data-image');
      var titleText = link.querySelector('.comunicado-title')?.textContent || '';
      var copyText = link.querySelector('.comunicado-desc')?.textContent || '';

      previewImage.setAttribute('src', imageSrc);
      previewImage.setAttribute('alt', titleText);
      previewTitle.textContent = titleText;
      previewCopy.textContent = copyText;
      // Actualizar botón de vista previa PDF según el comunicado seleccionado
      if (previewBtn) {
        var pdfPath = link.getAttribute('data-pdf');
        if (pdfPath) {
          previewBtn.hidden = false;
          previewBtn.disabled = false;
          previewBtn.classList.remove('is-disabled');
          previewBtn.onclick = function () {
            window.open(encodeURI(pdfPath), '_blank');
          };
        } else {
          previewBtn.hidden = true;
          previewBtn.disabled = true;
          previewBtn.classList.add('is-disabled');
          previewBtn.onclick = null;
        }
      }
      previewContainer.classList.remove('is-updating');

      // En móvil: desplazar suavemente la vista al panel de preview
      try {
        if (shouldScroll && window.innerWidth && window.innerWidth <= 768) {
          // preferimos centrar el contenedor de preview en pantalla
          previewContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } catch (e) {
        // fallback silencioso
      }
    }, 150);
  }

  function isDesktop() {
    return window.innerWidth > 768;
  }

  function startAutoRotate() {
    if (!isDesktop()) {
      if (autoRotateInterval) {
        clearInterval(autoRotateInterval);
        autoRotateInterval = null;
      }
      return;
    }

    if (autoRotateInterval) {
      clearInterval(autoRotateInterval);
    }

    autoRotateInterval = setInterval(function () {
      currentIndex = (currentIndex + 1) % comunicadoLinks.length;
      selectComunicado(comunicadoLinks[currentIndex], false);
    }, 5000);
  }

  if (comunicadoLinks.length && previewContainer && previewImage && previewTitle && previewCopy) {
    comunicadoLinks.forEach(function (link, index) {
      link.addEventListener('click', function (event) {
          event.preventDefault();
          selectComunicado(link, true);
          if (isDesktop()) {
            startAutoRotate();
          }
        });

      if (link.classList.contains('is-active')) {
        currentIndex = index;
      }
    });

    selectComunicado(
      document.querySelector('.comunicado-link.is-active') || comunicadoLinks[0],
      false
    );

    startAutoRotate();

    window.addEventListener('resize', function () {
      if (!isDesktop() && autoRotateInterval) {
        clearInterval(autoRotateInterval);
        autoRotateInterval = null;
      } else if (isDesktop() && !autoRotateInterval) {
        startAutoRotate();
      }
    });
  }
})();

// Mostrar el comunicado automáticamente al cargar la página
    document.addEventListener("DOMContentLoaded", function () {
      var announcementModal = document.getElementById("announcementModal");
      var closeButton = announcementModal.querySelector(".announcement-close-btn");

      setTimeout(function () {
        announcementModal.classList.add("active");
        announcementModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("announcement-open");
        closeButton.focus();
        window.setTimeout(function () {
          if (!announcementModal.classList.contains("active")) return;
          closeButton.focus();
        }, 350);
      }, 300); // Pequeño retardo de 300ms para efecto suave

      document.addEventListener("keydown", function (event) {
        if (!announcementModal.classList.contains("active")) return;

        if (event.key === "Escape") {
          closeAnnouncement();
        } else if (event.key === "Tab") {
          var focusableElements = announcementModal.querySelectorAll("a[href], button:not([disabled])");
          var firstElement = focusableElements[0];
          var lastElement = focusableElements[focusableElements.length - 1];

          if (!announcementModal.contains(document.activeElement)) {
            event.preventDefault();
            firstElement.focus();
          } else if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
          } else if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      });
    });

    // Función para cerrar el comunicado
    function closeAnnouncement() {
      var announcementModal = document.getElementById("announcementModal");
      announcementModal.classList.remove("active");
      announcementModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("announcement-open");
      document.querySelector(".brand-link").focus();
    }

    // Cerrar al hacer clic fuera de la tarjeta
    document.getElementById("announcementModal").addEventListener("click", function (e) {
      if (e.target === this) {
        closeAnnouncement();
      }
    });
