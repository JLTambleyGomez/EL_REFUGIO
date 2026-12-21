import { area, icon, image, list, same, select, seoFields, text, t, url } from "../builders";
import type { PageDef } from "../types";

const spanOptions = [
  { value: "md:col-span-1", label: "Normal (1 columna)" },
  { value: "md:col-span-2", label: "Ancho (2 columnas)" },
];

export const homePage: PageDef = {
  id: "home",
  label: "Inicio",
  path: "",
  sections: [
    {
      id: "hero",
      label: "Portada (hero)",
      description: "Primera pantalla. Puedes cambiar el video de fondo o usar una imagen.",
      styled: true,
      styleDefaults: { bgVideo: "/eco-hotel-video.webm", overlayColor: "#000000", overlayOpacity: 40 },
      fields: [
        text("badge", "Etiqueta superior", t(
          "El arte de hospedarse con propósito",
          "The Art of Staying with Purpose",
          "L'art de séjourner avec un but",
          "L'arte di soggiornare con uno scopo",
          "Die Kunst, mit Sinn zu übernachten",
        )),
        text("title", "Título principal", same("EL REFUGIO")),
        text("subtitle", "Frase", t(
          "Un espacio regenerativo donde el arte educa y la sostenibilidad transforma.",
          "A regenerative space where art educates and sustainability transforms.",
          "Un espace régénératif où l'art éduque et où la durabilité transforme.",
          "Uno spazio rigenerativo dove l'arte educa e la sostenibilità trasforma.",
          "Ein regenerativer Ort, an dem Kunst bildet und Nachhaltigkeit verwandelt.",
        )),
        text("cta", "Botón principal", t("RESERVA TU ESTADÍA", "BOOK YOUR STAY", "RÉSERVEZ VOTRE SÉJOUR", "PRENOTA IL TUO SOGGIORNO", "JETZT BUCHEN")),
        text("safeBadge", "Sello de seguridad", t(
          "Zona urbana segura y certificada",
          "Safe & Certified Urban Zone",
          "Zone urbaine sûre et certifiée",
          "Zona urbana sicura e certificata",
          "Sichere, zertifizierte Stadtlage",
        )),
      ],
    },
    {
      id: "location",
      label: "Ubicación y seguridad",
      styled: true,
      fields: [
        image("image", "Imagen", "/parque-de-los-loros-leticia.png"),
        text("imageBadge", "Etiqueta sobre la imagen", t("Refugio seguro", "Safe Haven", "Havre de paix", "Rifugio sicuro", "Sicherer Hafen")),
        text("caption", "Frase sobre la imagen", t(
          "Estratégicamente ubicado en el corazón urbano de Leticia, con tranquilidad y acceso inmediato a todo.",
          "Strategically located in the urban heart of Leticia, providing peace of mind and immediate access to everything.",
          "Idéalement situé au cœur urbain de Leticia, pour votre tranquillité et un accès immédiat à tout.",
          "In posizione strategica nel cuore urbano di Leticia, per la tua tranquillità e un accesso immediato a tutto.",
          "Strategisch im urbanen Herzen von Leticia gelegen – für Ruhe im Kopf und schnellen Zugang zu allem.",
        )),
        text("title", "Título", t(
          "Seguro. Céntrico. [[Cómodo.]]",
          "Safe. Central. [[Convenient.]]",
          "Sûr. Central. [[Pratique.]]",
          "Sicuro. Centrale. [[Comodo.]]",
          "Sicher. Zentral. [[Bequem.]]",
        ), "Usa [[texto]] para destacar con el color de acento y **texto** para negrita."),
        area("text", "Texto", t(
          "Seguridad, comodidad y una ubicación inmejorable. Disfruta de un **entorno privilegiado** en el corazón de Leticia, con acceso rápido al río Amazonas.",
          "Security, comfort, and an unbeatable location. Enjoy a **privileged setting** in the heart of Leticia, with quick access to the Amazon River.",
          "Sécurité, confort et emplacement imbattable. Profitez d'un **cadre privilégié** au cœur de Leticia, avec un accès rapide au fleuve Amazone.",
          "Sicurezza, comfort e una posizione imbattibile. Goditi un **ambiente privilegiato** nel cuore di Leticia, con accesso rapido al Rio delle Amazzoni.",
          "Sicherheit, Komfort und eine unschlagbare Lage. Genießen Sie ein **privilegiertes Umfeld** im Herzen von Leticia, mit schnellem Zugang zum Amazonas.",
        )),
        list("tags", "Puntos de interés", "text", [
          icon("icon", "Ícono", "MapPin"),
          text("text", "Texto", same("")),
        ], [
          { icon: "Camera", text: same("Parque de los Loros") },
          { icon: "ShoppingBag", text: t("Zona comercial", "Commercial Zone", "Zone commerciale", "Zona commerciale", "Einkaufsviertel") },
          { icon: "Coffee", text: t("Mejores restaurantes", "Top Restaurants", "Meilleurs restaurants", "Ottimi ristoranti", "Top-Restaurants") },
          { icon: "ShieldCheck", text: t("Estación de policía (10 min)", "Police Station (10 min)", "Poste de police (10 min)", "Stazione di polizia (10 min)", "Polizeistation (10 Min.)") },
          { icon: "MapPin", text: t("A 8 min del aeropuerto", "8 min from Airport", "À 8 min de l'aéroport", "A 8 min dall'aeroporto", "8 Min. zum Flughafen") },
          { icon: "Leaf", text: t("Cerca del río Amazonas", "Close to Amazonas River", "Près du fleuve Amazone", "Vicino al Rio delle Amazzoni", "Nahe am Amazonas") },
        ], "punto"),
        area("note", "Nota destacada", t(
          "Estamos en una zona residencial segura con alumbrado público las 24 horas, para que explores la cultura local sin preocupaciones.",
          "We are located in a safe residential area with 24/7 street lighting, allowing you to explore the local culture without worries.",
          "Nous sommes situés dans un quartier résidentiel sûr, éclairé 24h/24, pour explorer la culture locale l'esprit tranquille.",
          "Siamo in una zona residenziale sicura con illuminazione pubblica 24 ore su 24, per esplorare la cultura locale senza pensieri.",
          "Wir liegen in einer sicheren Wohngegend mit 24-Stunden-Straßenbeleuchtung – so erkunden Sie die lokale Kultur ganz unbesorgt.",
        )),
        text("attributesLabel", "Título de atributos", t("Atributos", "Attributes", "Atouts", "Caratteristiche", "Ausstattung")),
        list("attributes", "Sellos / atributos", "label", [
          image("image", "Imagen", ""),
          text("label", "Texto alternativo", same("")),
        ], [
          { image: "/pet.png", label: t("Admite mascotas", "Pet friendly", "Animaux acceptés", "Animali ammessi", "Haustiere willkommen") },
          { image: "/tours.png", label: t("Excursiones", "Tours", "Excursions", "Escursioni", "Touren") },
          { image: "/info.png", label: t("Información", "Information", "Informations", "Informazioni", "Informationen") },
          { image: "/lavanderia.png", label: t("Lavandería", "Laundry", "Blanchisserie", "Lavanderia", "Wäscheservice") },
          { image: "/bodega.png", label: t("Guarda equipaje", "Luggage storage", "Consigne à bagages", "Deposito bagagli", "Gepäckaufbewahrung") },
        ], "sello"),
      ],
    },
    {
      id: "spaces",
      label: "Espacios de exhibición (galería)",
      styled: true,
      fields: [
        text("title", "Título", t(
          "Espacios de [[exhibición]]",
          "Exhibition [[Spaces]]",
          "Espaces d'[[exposition]]",
          "Spazi [[espositivi]]",
          "Ausstellungs[[räume]]",
        )),
        area("text", "Texto", t(
          "Cada una de nuestras 10 habitaciones es una galería de **mitología y reciclaje creativo**. Capacidad para hasta 25 huéspedes.",
          "Each of our 10 rooms is a gallery of **mythology and upcycling**. Capacity for up to 25 guests.",
          "Chacune de nos 10 chambres est une galerie de **mythologie et de recyclage créatif**. Capacité jusqu'à 25 personnes.",
          "Ognuna delle nostre 10 camere è una galleria di **mitologia e riciclo creativo**. Capienza fino a 25 ospiti.",
          "Jedes unserer 10 Zimmer ist eine Galerie aus **Mythologie und Upcycling**. Platz für bis zu 25 Gäste.",
        )),
        list("items", "Imágenes de la galería", "title", [
          image("image", "Imagen", ""),
          text("title", "Título", same("")),
          text("desc", "Descripción (aparece al pasar el mouse)", same("")),
          select("span", "Ancho en pantallas grandes", spanOptions, "md:col-span-1"),
        ], [
          { image: "/mural-eco-hotel.png", span: "md:col-span-2", title: t("Murales mitológicos", "Mythological Murals", "Fresques mythologiques", "Murales mitologici", "Mythologische Wandbilder"), desc: t("Leyendas amazónicas pintadas a mano.", "Hand-painted Amazonian legends.", "Légendes amazoniennes peintes à la main.", "Leggende amazzoniche dipinte a mano.", "Handgemalte Legenden des Amazonas.") },
          { image: "/reciclaje.png", span: "md:col-span-1", title: t("Arte reciclado", "Upcycled Art", "Art recyclé", "Arte upcycling", "Upcycling-Kunst"), desc: t("Muebles de madera transformados.", "Transformed wood furniture.", "Meubles en bois transformés.", "Mobili in legno trasformati.", "Verwandelte Holzmöbel.") },
          { image: "/social-areas.png", span: "md:col-span-1", title: t("Zonas sociales", "Social Areas", "Espaces communs", "Aree sociali", "Gemeinschaftsbereiche"), desc: t("Diseño circular para conectar.", "Circular design for connection.", "Design circulaire pour se rencontrer.", "Design circolare per connettersi.", "Zirkuläres Design für Begegnung.") },
          { image: "/murals.png", span: "md:col-span-1", title: t("Habitaciones con murales", "Mural Rooms", "Chambres à fresques", "Camere con murales", "Zimmer mit Wandbildern"), desc: t("Habitaciones privadas con hermosos murales.", "Private rooms with beautiful murals.", "Chambres privées ornées de superbes fresques.", "Camere private con splendidi murales.", "Private Zimmer mit wunderschönen Wandbildern.") },
          { image: "/relax.png", span: "md:col-span-1", title: t("Rituales de bienestar", "Wellness Rituals", "Rituels de bien-être", "Rituali di benessere", "Wellness-Rituale"), desc: t("Rincones privados para relajarse y vivir rituales amazónicos.", "Private spots for relaxation and Amazonian rituals.", "Coins privés pour la détente et les rituels amazoniens.", "Angoli privati per rilassarsi e vivere rituali amazzonici.", "Private Rückzugsorte für Entspannung und amazonische Rituale.") },
        ], "imagen"),
      ],
    },
    {
      id: "services",
      label: "Servicios boutique",
      styled: true,
      fields: [
        text("title", "Título", t(
          "[[Servicios]] boutique exclusivos",
          "Exclusive Boutique [[Services]]",
          "[[Services]] boutique exclusifs",
          "[[Servizi]] boutique esclusivi",
          "Exklusive Boutique-[[Services]]",
        )),
        text("text", "Texto", t(
          "Pensados para el romance, la celebración y una conexión profunda con la selva.",
          "Designed for romance, celebration, and deep connection with the rainforest.",
          "Conçus pour la romance, la fête et une connexion profonde avec la forêt.",
          "Pensati per il romanticismo, la festa e una connessione profonda con la foresta.",
          "Gemacht für Romantik, Feiern und eine tiefe Verbindung zum Regenwald.",
        )),
        list("cards", "Tarjetas", "title", [
          image("image", "Imagen", ""),
          text("title", "Título", same("")),
          area("desc", "Descripción", same("")),
        ], [
          { image: "/cena.png", title: t("Cenas románticas", "Romantic Dinners", "Dîners romantiques", "Cene romantiche", "Romantische Dinner"), desc: t("Experiencias gastronómicas íntimas con ingredientes amazónicos exóticos.", "Intimate gastronomic experiences featuring exotic Amazonian ingredients.", "Expériences gastronomiques intimes avec des ingrédients amazoniens exotiques.", "Esperienze gastronomiche intime con ingredienti amazzonici esotici.", "Intime kulinarische Erlebnisse mit exotischen Zutaten aus dem Amazonas.") },
          { image: "/decoracion.png", title: t("Decoración temática", "Thematic Decor", "Décoration thématique", "Decorazioni a tema", "Thematische Dekoration"), desc: t("Ambientaciones especiales para aniversarios o lunas de miel con arte local sostenible.", "Special room sets for anniversaries or honeymoons with local sustainable art.", "Mises en scène pour anniversaires ou lunes de miel, avec de l'art local durable.", "Allestimenti speciali per anniversari o viaggi di nozze con arte locale sostenibile.", "Besondere Zimmerdekorationen für Jahrestage oder Flitterwochen mit nachhaltiger lokaler Kunst.") },
          { image: "/masaje.png", title: t("Rituales de relajación", "Relaxation Rituals", "Rituels de relaxation", "Rituali di relax", "Entspannungsrituale"), desc: t("Baños de espuma y masajes con productos 100 % naturales y biodegradables.", "Bubble baths and massages using 100% natural and biodegradable products.", "Bains moussants et massages avec des produits 100 % naturels et biodégradables.", "Bagni di schiuma e massaggi con prodotti 100% naturali e biodegradabili.", "Schaumbäder und Massagen mit 100 % natürlichen, biologisch abbaubaren Produkten.") },
        ], "tarjeta"),
      ],
    },
    {
      id: "awards",
      label: "Premios y certificaciones",
      styled: true,
      fields: [
        image("image", "Imagen del premio", "/premio.png"),
        text("quote", "Frase", t(
          "Ganadores del Premio Nacional de Calidad Turística y Negocio Verde certificado.",
          "National Tourism Quality Award Winners & Certified Green Business.",
          "Lauréats du Prix national de la qualité touristique et entreprise verte certifiée.",
          "Vincitori del Premio Nazionale per la Qualità Turistica e Impresa Verde certificata.",
          "Gewinner des Nationalen Tourismus-Qualitätspreises und zertifizierter Green Business.",
        )),
        list("chips", "Etiquetas", "text", [
          text("text", "Texto", same("")),
        ], [
          { text: t("Negocios Verdes", "Green Business", "Entreprise verte", "Impresa Verde", "Green Business") },
          { text: t("Economía circular", "Circular Economy", "Économie circulaire", "Economia circolare", "Kreislaufwirtschaft") },
          { text: t("Arte amazónico", "Amazonian Art", "Art amazonien", "Arte amazzonica", "Amazonische Kunst") },
        ], "etiqueta"),
      ],
    },
    {
      id: "rooms",
      label: "Vista previa de habitaciones",
      description: "Las habitaciones en sí se editan en «Habitaciones». Aquí van los textos de la sección.",
      styled: true,
      fields: [
        text("kicker", "Etiqueta superior", t("Santuarios privados", "Private Sanctuaries", "Sanctuaires privés", "Santuari privati", "Private Zufluchtsorte")),
        text("title", "Título", t(
          "El arte de\n[[descansar]]",
          "The Art of\n[[Resting]]",
          "L'art de\n[[se reposer]]",
          "L'arte di\n[[riposare]]",
          "Die Kunst des\n[[Ruhens]]",
        ), "Enter crea un salto de línea."),
        text("text", "Texto", t(
          "Explora nuestras 10 habitaciones únicas donde la mitología amazónica se une al lujo sostenible.",
          "Explore our 10 unique rooms where Amazonian mythology meets sustainable luxury.",
          "Découvrez nos 10 chambres uniques où la mythologie amazonienne rencontre le luxe durable.",
          "Scopri le nostre 10 camere uniche dove la mitologia amazzonica incontra il lusso sostenibile.",
          "Entdecken Sie unsere 10 einzigartigen Zimmer, in denen amazonische Mythologie auf nachhaltigen Luxus trifft.",
        )),
        text("button", "Botón", t("Ver todas las habitaciones en detalle", "View All Rooms in Detail", "Voir toutes les chambres en détail", "Vedi tutte le camere in dettaglio", "Alle Zimmer im Detail ansehen")),
        text("hover", "Texto al pasar el mouse", t(
          "Explora esta\nhabitación galería",
          "Explore this\ngallery room",
          "Découvrez cette\nchambre galerie",
          "Scopri questa\ncamera galleria",
          "Entdecken Sie dieses\nGaleriezimmer",
        )),
      ],
    },
    {
      id: "cta",
      label: "Llamado final a reservar",
      styled: true,
      styleDefaults: { bgColor: "#a97411" },
      fields: [
        text("title", "Título", t(
          "Hospédate con [[propósito]].",
          "Stay with [[Purpose]].",
          "Séjournez avec [[sens]].",
          "Soggiorna con [[scopo]].",
          "Übernachten mit [[Sinn]].",
        )),
        text("text", "Texto", t(
          "Reserva hoy tu refugio seguro y artístico en Leticia. Ideal para viajeros solos, parejas y grupos de hasta 25 personas.",
          "Book your safe and artistic haven in Leticia today. Perfect for solo travelers, couples, and groups of up to 25.",
          "Réservez dès aujourd'hui votre havre sûr et artistique à Leticia. Idéal pour voyageurs solo, couples et groupes jusqu'à 25 personnes.",
          "Prenota oggi il tuo rifugio sicuro e artistico a Leticia. Ideale per viaggiatori singoli, coppie e gruppi fino a 25 persone.",
          "Buchen Sie noch heute Ihr sicheres, künstlerisches Refugium in Leticia. Ideal für Alleinreisende, Paare und Gruppen bis 25 Personen.",
        )),
        text("button", "Botón", t("Reservar ahora", "Book Now", "Réserver", "Prenota ora", "Jetzt buchen")),
        url("href", "Enlace del botón", "/rooms"),
      ],
    },
    {
      id: "seo",
      label: "SEO de esta página",
      fields: seoFields(
        t("Ecohotel El Refugio | Hotel boutique seguro en Leticia, Amazonas", "Ecohotel El Refugio | Safe & Boutique Stay in Leticia, Amazonas", "Ecohotel El Refugio | Séjour boutique et sûr à Leticia, Amazonas", "Ecohotel El Refugio | Soggiorno boutique e sicuro a Leticia, Amazonas", "Ecohotel El Refugio | Sicherer Boutique-Aufenthalt in Leticia, Amazonas"),
        t(
          "Hospédate en el corazón de Leticia. Hotel boutique urbano inspirado en la cultura amazónica: seguro, sostenible y artístico. Premio Nacional de Calidad Turística.",
          "Stay in the heart of Leticia. An urban boutique hotel inspired by Amazonian culture. Safe, sustainable, and artistic. Awarded for Tourism Quality.",
          "Séjournez au cœur de Leticia. Hôtel boutique urbain inspiré de la culture amazonienne : sûr, durable et artistique. Primé pour la qualité touristique.",
          "Soggiorna nel cuore di Leticia. Hotel boutique urbano ispirato alla cultura amazzonica: sicuro, sostenibile e artistico. Premiato per la qualità turistica.",
          "Übernachten Sie im Herzen von Leticia. Urbanes Boutique-Hotel, inspiriert von der amazonischen Kultur: sicher, nachhaltig und künstlerisch. Ausgezeichnet für Tourismusqualität.",
        ),
      ),
    },
  ],
};
