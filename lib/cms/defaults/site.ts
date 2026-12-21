import { area, color, font, image, list, same, seoFields, text, t, url } from "../builders";
import type { PageDef } from "../types";

const WA = "https://wa.me/573133949697";

export const sitePage: PageDef = {
  id: "site",
  label: "Sitio global",
  path: "",
  sections: [
    {
      id: "theme",
      label: "Colores y tipografía globales",
      description: "Se aplican a todo el sitio. Cada sección puede sobrescribirlos en su propio estilo.",
      fields: [
        color("primary", "Color principal (botones, íconos, detalles)", "#84cc16"),
        color("secondary", "Color secundario", "#16a34a"),
        color("accent", "Color de acento (palabras destacadas)", "#fef08a"),
        color("pageBg", "Color de fondo de la página", "#18181b"),
        color("textColor", "Color de texto general", "#ededed"),
        image("bodyBgImage", "Imagen de fondo de la página", "/fondo.png", "Se ve detrás de las secciones semitransparentes."),
        font("fontHeading", "Fuente de títulos", "geist"),
        font("fontBody", "Fuente de textos", "geist"),
      ],
    },
    {
      id: "brand",
      label: "Marca y contacto",
      fields: [
        text("name", "Nombre del hotel (barra superior)", same("EL REFUGIO")),
        text("legalName", "Nombre completo (SEO y pie de página)", same("Ecohotel El Refugio Boutique")),
        image("logo", "Logo", "/logo-transparente.png"),
        text("phone", "Teléfono (como se muestra)", same("+57 3133949697")),
        text("whatsapp", "WhatsApp (solo números, con código de país)", same("573133949697"), "Ej. 573133949697. Se usa para los botones de WhatsApp."),
        text("email", "Correo", same("elrefugiodelafloresta@gmail.com")),
        text("instagram", "Usuario de Instagram (sin @)", same("ecohotel_elrefugio")),
        text("address", "Dirección / ciudad", t("Leticia, Amazonas, Colombia", "Leticia, Amazonas, Colombia", "Leticia, Amazonas, Colombie", "Leticia, Amazonas, Colombia", "Leticia, Amazonas, Kolumbien")),
        text("streetAddress", "Dirección para buscadores", t("Centro urbano de Leticia", "Leticia Urban Center", "Centre urbain de Leticia", "Centro urbano di Leticia", "Stadtzentrum von Leticia")),
      ],
    },
    {
      id: "navbar",
      label: "Barra de navegación",
      description: "Fondo = color de la barra al bajar la página. Texto = color de los enlaces.",
      styled: true,
      styleOptions: ["bgColor", "textColor", "hidden"],
      fields: [
        list("links", "Enlaces del menú", "label", [
          text("label", "Texto", same("")),
          url("href", "Enlace", "/"),
        ], [
          { label: t("Inicio", "Home", "Accueil", "Home", "Startseite"), href: "/" },
          { label: t("Habitaciones", "Rooms", "Chambres", "Camere", "Zimmer"), href: "/rooms" },
          { label: t("Servicios", "Services", "Services", "Servizi", "Leistungen"), href: "/services" },
          { label: t("Sostenibilidad y arte", "Sustainability & Art", "Durabilité et art", "Sostenibilità e arte", "Nachhaltigkeit & Kunst"), href: "/purpose" },
          { label: t("Contacto", "Contact", "Contact", "Contatti", "Kontakt"), href: "/contact" },
        ], "enlace"),
        text("cta", "Texto del botón de reserva", t("RESERVAR", "BOOK NOW", "RÉSERVER", "PRENOTA", "BUCHEN")),
      ],
    },
    {
      id: "footer",
      label: "Pie de página",
      styled: true,
      fields: [
        area("description", "Descripción de la marca", t(
          "El arte de hospedarse con propósito. Un oasis urbano boutique en Leticia, Amazonas, comprometido con la economía circular y el arte amazónico.",
          "The art of staying with purpose. An urban boutique oasis in Leticia, Amazonas, committed to circular economy and Amazonian art.",
          "L'art de séjourner avec un but. Une oasis urbaine boutique à Leticia, Amazonas, engagée pour l'économie circulaire et l'art amazonien.",
          "L'arte di soggiornare con uno scopo. Un'oasi urbana boutique a Leticia, Amazonas, impegnata per l'economia circolare e l'arte amazzonica.",
          "Die Kunst, mit Sinn zu übernachten. Eine urbane Boutique-Oase in Leticia, Amazonas, verpflichtet der Kreislaufwirtschaft und der amazonischen Kunst.",
        )),
        text("navTitle", "Título columna navegación", t("Navegación", "Navigation", "Navigation", "Navigazione", "Navigation")),
        list("navLinks", "Enlaces de navegación", "label", [
          text("label", "Texto", same("")),
          url("href", "Enlace", "/"),
        ], [
          { label: t("Habitaciones temáticas", "Thematic Rooms", "Chambres thématiques", "Camere a tema", "Themenzimmer"), href: "/rooms" },
          { label: t("Nuestro concepto ecológico", "Our Eco-Concept", "Notre éco-concept", "Il nostro eco-concetto", "Unser Öko-Konzept"), href: "/purpose" },
          { label: t("Experiencias privadas", "Private Experiences", "Expériences privées", "Esperienze private", "Private Erlebnisse"), href: "/services" },
          { label: t("Ubicación y seguridad", "Location & Safety", "Emplacement et sécurité", "Posizione e sicurezza", "Lage & Sicherheit"), href: "/contact" },
        ], "enlace"),
        text("contactTitle", "Título columna contacto", t("Contáctanos", "Contact Us", "Contactez-nous", "Contattaci", "Kontakt")),
        text("travelTitle", "Título columna viaje sostenible", t("Viaje sostenible", "Sustainable Travel", "Voyage durable", "Viaggio sostenibile", "Nachhaltig reisen")),
        text("travelText", "Texto columna viaje sostenible", t(
          "Únete a nuestra comunidad de viajeros conscientes en el Amazonas.",
          "Join our community of conscious travelers in the Amazon.",
          "Rejoignez notre communauté de voyageurs conscients en Amazonie.",
          "Unisciti alla nostra comunità di viaggiatori consapevoli in Amazzonia.",
          "Werden Sie Teil unserer Gemeinschaft bewusster Reisender im Amazonas.",
        )),
        text("travelButton", "Texto del botón", t("PEDIR MATERIAL DE VIAJE", "GET TRAVEL MATERIAL", "OBTENIR LE GUIDE DE VOYAGE", "RICHIEDI IL MATERIALE DI VIAGGIO", "REISEMATERIAL ANFORDERN")),
        url("travelHref", "Enlace del botón", WA, "Por defecto abre WhatsApp."),
        text("copyright", "Derechos de autor", t(
          "© 2026 Ecohotel El Refugio Boutique. Todos los derechos reservados.",
          "© 2026 Ecohotel El Refugio Boutique. All rights reserved.",
          "© 2026 Ecohotel El Refugio Boutique. Tous droits réservés.",
          "© 2026 Ecohotel El Refugio Boutique. Tutti i diritti riservati.",
          "© 2026 Ecohotel El Refugio Boutique. Alle Rechte vorbehalten.",
        )),
        list("legal", "Enlaces legales (privacidad, términos…)", "label", [
          text("label", "Texto", same("")),
          url("href", "Enlace", "/"),
        ], [], "enlace"),
      ],
    },
    {
      id: "booking",
      label: "Ventana de reservas",
      description: "Aparece al pulsar «Reservar».",
      fields: [
        text("title", "Título", t("Reserva tu estadía", "Book your stay", "Réservez votre séjour", "Prenota il tuo soggiorno", "Buchen Sie Ihren Aufenthalt")),
        text("subtitle", "Subtítulo", t(
          "Elige tus fechas y paga de forma segura. Tu reserva queda confirmada al instante.",
          "Pick your dates and pay securely. Your booking is confirmed instantly.",
          "Choisissez vos dates et payez en toute sécurité. Votre réservation est confirmée immédiatement.",
          "Scegli le date e paga in sicurezza. La prenotazione è confermata subito.",
          "Wählen Sie Ihre Daten und zahlen Sie sicher. Ihre Buchung wird sofort bestätigt.",
        )),
        list("platforms", "Plataformas de reserva", "name", [
          text("name", "Nombre", same("")),
          image("logo", "Logo", ""),
          url("url", "Enlace", "https://"),
        ], [
          { name: same("Booking.com"), logo: "/booking.png", url: "https://www.booking.com/hotel/co/el-refugio-de-la-floresta.es.html" },
          { name: same("Airbnb"), logo: "/airbnb.png", url: "https://www.airbnb.com.co/rooms/41740583" },
          { name: same("Expedia"), logo: "/expedia.png", url: "https://www.expedia.com/es/Leticia-Hoteles-Ecohotel-El-Refugio-Boutique.h101202303.Informacion-Hotel" },
          { name: same("Hostelworld"), logo: "/hotelsworld.png", url: "https://www.spanish.hostelworld.com/pwa/hosteldetails.php/Eco-Hotel-El-Refugio-Boutique/Leticia/324822" },
          { name: same("Despegar"), logo: "/despegar.png", url: "https://www.despegar.com.co/accommodations/detail/5799264" },
          { name: same("PriceTravel"), logo: "/priceTravel.png", url: "https://www.pricetravel.com/es/hotel/ecohotel-el-refugio-boutique_a569646" },
        ], "plataforma"),
        text("directButton", "Botón de reserva directa", t("Reservar directo por WhatsApp", "Book directly via WhatsApp", "Réserver directement par WhatsApp", "Prenota direttamente su WhatsApp", "Direkt über WhatsApp buchen")),
        url("directHref", "Enlace de reserva directa", WA, "WhatsApp, un formulario o un motor de reservas propio."),
        text("note", "Nota inferior", t("Preferimos la reserva directa", "Preference for direct booking", "Nous privilégions la réservation directe", "Preferiamo la prenotazione diretta", "Direktbuchung bevorzugt")),
      ],
    },
    {
      id: "labels",
      label: "Textos generales de la interfaz",
      description: "Etiquetas que se repiten en varias páginas. {n} se reemplaza por el número.",
      fields: [
        text("upTo", "Capacidad", t("Hasta {n} huéspedes", "Up to {n} guests", "Jusqu'à {n} personnes", "Fino a {n} ospiti", "Bis zu {n} Gäste")),
        text("amenities", "Título de servicios incluidos", t("Servicios incluidos", "Amenities Included", "Équipements inclus", "Servizi inclusi", "Inklusivleistungen")),
        text("ratesStart", "Etiqueta de precio", t("Tarifas desde", "Rates start at", "Tarifs à partir de", "Tariffe da", "Preise ab")),
        text("perNight", "Unidad de precio", t("COP / noche", "COP / Night", "COP / nuit", "COP / notte", "COP / Nacht")),
        text("bookNow", "Botón reservar", t("RESERVAR", "BOOK NOW", "RÉSERVER", "PRENOTA", "BUCHEN")),
        text("noRooms", "Sin habitaciones", t("Pronto publicaremos nuestras habitaciones.", "Our rooms will be published soon.", "Nos chambres seront bientôt publiées.", "Le nostre camere saranno presto pubblicate.", "Unsere Zimmer werden bald veröffentlicht.")),
        text("languageLabel", "Selector de idioma", t("Idioma", "Language", "Langue", "Lingua", "Sprache")),
        text("notFoundTitle", "Página no encontrada: título", t("Página no encontrada", "Page not found", "Page introuvable", "Pagina non trovata", "Seite nicht gefunden")),
        text("notFoundText", "Página no encontrada: texto", t("La página que buscas no existe o fue movida.", "The page you are looking for does not exist or has moved.", "La page que vous cherchez n'existe pas ou a été déplacée.", "La pagina che cerchi non esiste o è stata spostata.", "Die gesuchte Seite existiert nicht oder wurde verschoben.")),
        text("notFoundBack", "Página no encontrada: botón", t("Volver al inicio", "Back to home", "Retour à l'accueil", "Torna alla home", "Zurück zur Startseite")),
      ],
    },
    {
      id: "seo",
      label: "SEO general",
      fields: [
        ...seoFields(
          t("Ecohotel El Refugio | Hotel boutique en Leticia, Amazonas", "Ecohotel El Refugio | Boutique Stay in Leticia, Amazonas", "Ecohotel El Refugio | Hôtel boutique à Leticia, Amazonas", "Ecohotel El Refugio | Hotel boutique a Leticia, Amazonas", "Ecohotel El Refugio | Boutique-Hotel in Leticia, Amazonas"),
          t(
            "Vive el arte de hospedarte con propósito en Leticia, Amazonas. Hotel ecológico seguro y artístico en la mejor zona urbana de la Amazonía colombiana.",
            "Experience the art of sustainable lodging in Leticia, Amazonas. Safe, eco-friendly, and located in the best urban area of the Colombian Amazon.",
            "Découvrez l'art de l'hébergement durable à Leticia, Amazonas. Sûr, écologique et situé dans le meilleur quartier urbain de l'Amazonie colombienne.",
            "Scopri l'arte dell'ospitalità sostenibile a Leticia, Amazonas. Sicuro, ecologico e nella migliore zona urbana dell'Amazzonia colombiana.",
            "Erleben Sie nachhaltiges Übernachten in Leticia, Amazonas. Sicher, umweltfreundlich und im besten Stadtviertel des kolumbianischen Amazonas.",
          ),
        ),
        image("ogImage", "Imagen al compartir en redes (1200×630)", "/parque-de-los-loros-leticia.png"),
        text("priceRange", "Rango de precios (SEO)", same("$$")),
      ],
    },
  ],
};
