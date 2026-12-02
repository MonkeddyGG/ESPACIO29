document.addEventListener('DOMContentLoaded', () => {
    /* ================= 1. HEADER SCROLL & MENÚ MÓVIL ================= */
    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    const navLinks = document.querySelectorAll('.nav-link');

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();

    menuToggle.addEventListener('click', () => {
        nav.classList.toggle('open');
    });

    navLinks.forEach((link) => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            navLinks.forEach((l) => l.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* ================= 2. ANIMACIÓN DE APARICIÓN (SCROLL REVEAL) ================= */
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );

    revealElements.forEach((el) => revealObserver.observe(el));

    /* ================= 3. FILTRO DE PORTAFOLIO & LIGHTBOX ================= */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            filterButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            galleryItems.forEach((item) => {
                const category = item.getAttribute('data-category');
                if (filter === 'all' || category === filter) {
                    item.classList.remove('hide');
                } else {
                    item.classList.add('hide');
                }
            });
        });
    });

    // Lightbox
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxTitle = document.getElementById('lightboxTitle');
    const lightboxDesc = document.getElementById('lightboxDesc');
    const lightboxClose = document.getElementById('lightboxClose');

    galleryItems.forEach((item) => {
        item.addEventListener('click', () => {
            const img = item.querySelector('img');
            const title = item.querySelector('h4').textContent;
            const desc = item.querySelector('p').textContent;

            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxTitle.textContent = title;
            lightboxDesc.textContent = desc;
            lightbox.classList.add('open');
            lightbox.setAttribute('aria-hidden', 'false');
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
    };

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLightbox();
    });

    /* ================= 4. PRESELECCIÓN DESDE TARJETAS DE SERVICIO ================= */
    const serviceLinks = document.querySelectorAll('.service-link');
    const serviceSelect = document.getElementById('serviceType');

    serviceLinks.forEach((link) => {
        link.addEventListener('click', () => {
            const chosenService = link.getAttribute('data-service');
            if (chosenService && serviceSelect) {
                serviceSelect.value = chosenService;
                updateEstimate();
            }
        });
    });

    /* ================= 5. CALCULADORA DE ESTIMACIÓN EN TIEMPO REAL ================= */
    const spaceCategory = document.getElementById('spaceCategory');
    const areaRange = document.getElementById('areaRange');
    const areaOutput = document.getElementById('areaOutput');
    const estimateValue = document.getElementById('estimateValue');
    const estimateNote = document.getElementById('estimateNote');

    const formatCurrency = (num) =>
        new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN',
            maximumFractionDigits: 0,
        }).format(num);

    const updateEstimate = () => {
        const selectedService = serviceSelect.options[serviceSelect.selectedIndex];
        const selectedSpace = spaceCategory.options[spaceCategory.selectedIndex];

        const baseRate = parseFloat(selectedService.getAttribute('data-rate')) || 650;
        const multiplier = parseFloat(selectedSpace.getAttribute('data-mult')) || 1;
        const area = parseInt(areaRange.value, 10);

        areaOutput.textContent = `${area} m²`;

        let minTotal = Math.round((area * baseRate * multiplier) / 500) * 500;
        if (minTotal < 4500) minTotal = 4500;
        const maxTotal = Math.round((minTotal * 1.35) / 500) * 500;

        estimateValue.textContent = `${formatCurrency(minTotal)} – ${formatCurrency(maxTotal)} MXN`;
        estimateNote.textContent = `*Estimación referencial para ${selectedService.value.toLowerCase()} en espacio ${selectedSpace.value.toLowerCase()} (${area} m²).`;
    };

    serviceSelect.addEventListener('change', updateEstimate);
    spaceCategory.addEventListener('change', updateEstimate);
    areaRange.addEventListener('input', updateEstimate);
    updateEstimate();

    /* ================= 6. ENVÍO DE COTIZACIÓN A WHATSAPP ================= */
    const quoteForm = document.getElementById('quoteForm');
    const formFeedback = document.getElementById('formFeedback');

    quoteForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('clientName').value.trim();
        const phone = document.getElementById('clientPhone').value.trim();
        const service = serviceSelect.value;
        const space = spaceCategory.value;
        const area = areaRange.value;
        const city = document.getElementById('projectCity').value.trim() || 'No especificada';
        const details = document.getElementById('projectDetails').value.trim() || 'Sin comentarios adicionales';
        const estRange = estimateValue.textContent;

        const message =
            `Hola Espacio 29, me gustaría solicitar una cotización:%0A%0A` +
            `• *Nombre:* ${encodeURIComponent(name)}%0A` +
            `• *Teléfono:* ${encodeURIComponent(phone)}%0A` +
            `• *Servicio:* ${encodeURIComponent(service)}%0A` +
            `• *Tipo de espacio:* ${encodeURIComponent(space)}%0A` +
            `• *Superficie aprox.:* ${area} m²%0A` +
            `• *Ubicación:* ${encodeURIComponent(city)}%0A` +
            `• *Estimación web:* ${encodeURIComponent(estRange)}%0A` +
            `• *Detalles:* ${encodeURIComponent(details)}`;

        formFeedback.textContent = 'Redirigiendo a WhatsApp oficial de Espacio 29...';

        // Abre el enlace de WhatsApp Business de Espacio 29 con el resumen listo
        window.open(`https://wa.me/message/KCP3POKFC7TEO1?text=${message}`, '_blank', 'noopener');
    });

    /* ================= 7. AÑO DINÁMICO EN FOOTER ================= */
    document.getElementById('currentYear').textContent = new Date().getFullYear();
});