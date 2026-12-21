import { area, icon, image, list, same, seoFields, text, t, url } from "../builders";
import type { PageDef } from "../types";

export const roomsPage: PageDef = {
  id: "rooms",
  label: "Habitaciones",
  path: "/rooms",
  sections: [
    {
      id: "header",
      label: "Encabezado",
      description: "Las habitaciones (fotos, precios, descripción) se editan en el menú «Habitaciones».",
      styled: true,
      fields: [
        text("kicker", "Etiqueta superior", t("Experiencia boutique", "Boutique Experience", "Expérience boutique", "Esperienza boutique", "Boutique-Erlebnis")),
        text("title", "Título", t(
          "Alojamiento\n[[con propósito]]",
          "Accommodation\n[[with Purpose]]",
          "Hébergement\n[[avec sens]]",
          "Alloggio\n[[con scopo]]",
          "Unterkunft\n[[mit Sinn]]",
        )),
        text("text", "Texto", t(
          "Cada habitación es una pieza única de narrativa amazónica.",
          "Each room is a unique piece of Amazonian storytelling.",
          "Chaque chambre est une pièce unique de récit amazonien.",
          "Ogni camera è un pezzo unico di narrazione amazzonica.",
          "Jedes Zimmer ist ein einzigartiges Stück amazonischer Erzählkunst.",
        )),
      ],
    },
    {
      id: "why",
      label: "¿Por qué son únicas?",
      styled: true,
      styleDefaults: { bgColor: "#18181b" },
      fields: [
        text("title", "Título", t(
          "¿Por qué nuestras habitaciones son únicas?",
          "Why are our rooms unique?",
          "Pourquoi nos chambres sont-elles uniques ?",
          "Perché le nostre camere sono uniche?",
          "Warum sind unsere Zimmer einzigartig?",
        )),
        list("items", "Razones", "title", [
          text("title", "Título", same("")),
          area("text", "Texto", same("")),
        ], [
          { title: t("Murales mitológicos", "Mythological Murals", "Fresques mythologiques", "Murales mitologici", "Mythologische Wandbilder"), text: t("Cada habitación tiene arte pintado a mano que representa los espíritus y leyendas del Amazonas.", "Every room features hand-painted art representing the spirits and legends of the Amazon.", "Chaque chambre présente un art peint à la main représentant les esprits et légendes de l'Amazonie.", "Ogni camera ospita arte dipinta a mano che rappresenta gli spiriti e le leggende dell'Amazzonia.", "Jedes Zimmer zeigt handgemalte Kunst, die die Geister und Legenden des Amazonas darstellt.") },
          { title: t("Madera reciclada", "Upcycled Wood", "Bois recyclé", "Legno riciclato", "Upcycling-Holz"), text: t("Muebles hechos con madera que recibió una segunda vida mediante la transformación artesanal.", "Furniture made from wood that was given a second life through artisanal transformation.", "Des meubles en bois qui ont reçu une seconde vie grâce à une transformation artisanale.", "Mobili in legno che ha ricevuto una seconda vita grazie alla trasformazione artigianale.", "Möbel aus Holz, das durch handwerkliche Verwandlung ein zweites Leben erhielt.") },
          { title: t("Hospitalidad regenerativa", "Regenerative Hospitality", "Hospitalité régénérative", "Ospitalità rigenerativa", "Regenerative Gastfreundschaft"), text: t("Al hospedarte aquí apoyas a un negocio certificado por su calidad ambiental en Colombia.", "By staying here, you support a business certified for its environmental quality in Colombia.", "En séjournant ici, vous soutenez une entreprise certifiée pour sa qualité environnementale en Colombie.", "Soggiornando qui sostieni un'attività certificata per la sua qualità ambientale in Colombia.", "Mit Ihrem Aufenthalt unterstützen Sie einen in Kolumbien für seine Umweltqualität zertifizierten Betrieb.") },
        ], "razón"),
        text("noteTitle", "Título de la nota", t("Nota de seguridad y limpieza:", "Security & Cleaning Note:", "Note sur la sécurité et la propreté :", "Nota su sicurezza e pulizia:", "Hinweis zu Sicherheit und Sauberkeit:")),
        area("noteText", "Texto de la nota", t(
          "Nos esforzamos por mantener los más altos estándares de limpieza y desinfección. Al estar en la zona urbana pavimentada, nuestras habitaciones están libres del exceso de humedad y lodo que se encuentra en los lodges de selva remotos.",
          "We strive to maintain the highest standards of cleanliness and disinfection. Located in the paved urban area, our rooms are free from the excess humidity and mud found in remote jungle lodges.",
          "Nous nous efforçons de maintenir les plus hauts standards de propreté et de désinfection. Situées en zone urbaine goudronnée, nos chambres sont à l'abri de l'humidité excessive et de la boue des lodges isolés en pleine jungle.",
          "Ci impegniamo a mantenere i più alti standard di pulizia e disinfezione. Essendo nella zona urbana asfaltata, le nostre camere sono prive dell'eccesso di umidità e fango tipico dei lodge isolati nella giungla.",
          "Wir achten auf höchste Standards bei Sauberkeit und Desinfektion. Dank der asphaltierten Stadtlage sind unsere Zimmer frei von der übermäßigen Feuchtigkeit und dem Schlamm abgelegener Dschungel-Lodges.",
        )),
      ],
    },
    {
      id: "seo",
      label: "SEO de esta página",
      fields: seoFields(
        t("Habitaciones temáticas en Leticia, Amazonas", "Thematic Rooms in Leticia, Amazonas", "Chambres thématiques à Leticia, Amazonas", "Camere a tema a Leticia, Amazonas", "Themenzimmer in Leticia, Amazonas"),
        t(
          "Habitaciones con murales mitológicos y muebles reciclados en el centro de Leticia. Reserva tu estadía en el Amazonas.",
          "Rooms with mythological murals and upcycled furniture in the center of Leticia. Book your stay in the Amazon.",
          "Chambres avec fresques mythologiques et meubles recyclés au centre de Leticia. Réservez votre séjour en Amazonie.",
          "Camere con murales mitologici e mobili riciclati nel centro di Leticia. Prenota il tuo soggiorno in Amazzonia.",
          "Zimmer mit mythologischen Wandbildern und Upcycling-Möbeln im Zentrum von Leticia. Buchen Sie Ihren Aufenthalt im Amazonas.",
        ),
      ),
    },
  ],
};

export const servicesPage: PageDef = {
  id: "services",
  label: "Servicios",
  path: "/services",
  sections: [
    {
      id: "header",
      label: "Encabezado con imagen",
      styled: true,
      styleDefaults: { bgColor: "#18181b", bgImage: "/service-banner.png", overlayColor: "#000000", overlayOpacity: 55 },
      fields: [
        text("kicker", "Etiqueta superior", t("Exclusividad y bienestar", "Exclusivity & Well-being", "Exclusivité et bien-être", "Esclusività e benessere", "Exklusivität & Wohlbefinden")),
        text("title", "Título", t("ELEVA TU [[estadía]]", "ELEVATE YOUR [[Stay]]", "SUBLIMEZ VOTRE [[séjour]]", "ELEVA IL TUO [[soggiorno]]", "VERFEINERN SIE IHREN [[Aufenthalt]]")),
        text("quote", "Frase", t(
          "Creemos que cada estadía merece una celebración. Experiencias a la medida para el romance y la relajación.",
          "We believe every stay deserves a celebration. Tailored experiences for romance and relaxation.",
          "Nous croyons que chaque séjour mérite une célébration. Des expériences sur mesure pour la romance et la détente.",
          "Crediamo che ogni soggiorno meriti una celebrazione. Esperienze su misura per romanticismo e relax.",
          "Wir glauben, dass jeder Aufenthalt eine Feier verdient. Maßgeschneiderte Erlebnisse für Romantik und Entspannung.",
        )),
      ],
    },
    {
      id: "blocks",
      label: "Servicios destacados",
      description: "Bloques que alternan imagen a izquierda y derecha. Los servicios con precio (cena, masaje…) se editan en el menú «Servicios».",
      styled: true,
      fields: [
        list("items", "Bloques", "title", [
          icon("icon", "Ícono", "Sparkles"),
          text("kicker", "Etiqueta", same("")),
          text("title", "Título", same("")),
          area("text", "Texto", same("")),
          area("bullets", "Lista con viñetas (una por línea)", same("")),
          area("chips", "Etiquetas redondeadas (una por línea)", same("")),
          area("quote", "Cita destacada", same("")),
          image("image", "Imagen", ""),
        ], [
          {
            icon: "Utensils", image: "/cena.png",
            kicker: t("Gastronomía", "Gastronomy", "Gastronomie", "Gastronomia", "Gastronomie"),
            title: t("Cenas románticas privadas", "Private Romantic Dinners", "Dîners romantiques privés", "Cene romantiche private", "Private romantische Dinner"),
            text: t(
              "Disfruta una velada íntima con los sabores exóticos del Amazonas. Nuestras cenas se preparan con ingredientes locales y crean una fusión única de tradición y elegancia boutique.",
              "Enjoy an intimate evening featuring the exotic flavors of the Amazon. Our dinners are designed with locally sourced ingredients, creating a unique fusion of tradition and boutique elegance.",
              "Profitez d'une soirée intime aux saveurs exotiques de l'Amazonie. Nos dîners sont préparés avec des ingrédients locaux, pour une fusion unique entre tradition et élégance boutique.",
              "Goditi una serata intima con i sapori esotici dell'Amazzonia. Le nostre cene sono preparate con ingredienti locali e creano una fusione unica di tradizione ed eleganza boutique.",
              "Genießen Sie einen intimen Abend mit den exotischen Aromen des Amazonas. Unsere Dinner entstehen aus regionalen Zutaten und verbinden Tradition mit Boutique-Eleganz.",
            ),
            bullets: t(
              "Servicio de chef privado disponible\nMenú de inspiración amazónica",
              "Private Chef service available\nAmazonian-inspired menu",
              "Service de chef privé disponible\nMenu d'inspiration amazonienne",
              "Servizio di chef privato disponibile\nMenu di ispirazione amazzonica",
              "Privater Kochservice verfügbar\nMenü mit amazonischer Inspiration",
            ),
            chips: same(""), quote: same(""),
          },
          {
            icon: "Heart", image: "/decoracion.png",
            kicker: t("Celebraciones", "Celebrations", "Célébrations", "Celebrazioni", "Feiern"),
            title: t("Decoración temática", "Thematic Decoration", "Décoration thématique", "Decorazione a tema", "Thematische Dekoration"),
            text: t(
              "Ya sea un aniversario, una luna de miel o un momento especial, transformamos tu habitación en un santuario de celebración con materiales sostenibles y flora local.",
              "Whether it is an anniversary, a honeymoon, or a special milestone, we transform your room into a celebratory sanctuary using sustainable materials and local flora.",
              "Anniversaire, lune de miel ou moment spécial : nous transformons votre chambre en sanctuaire festif avec des matériaux durables et la flore locale.",
              "Che sia un anniversario, un viaggio di nozze o un traguardo speciale, trasformiamo la tua camera in un santuario di festa con materiali sostenibili e flora locale.",
              "Ob Jahrestag, Flitterwochen oder besonderer Meilenstein – wir verwandeln Ihr Zimmer mit nachhaltigen Materialien und lokaler Flora in ein festliches Refugium.",
            ),
            bullets: same(""), chips: same(""),
            quote: t(
              "Ambientaciones artísticas a la medida del propósito de tu celebración.",
              "Artistic sets tailored to your celebration's purpose.",
              "Des décors artistiques adaptés à l'objet de votre célébration.",
              "Allestimenti artistici su misura per lo scopo della tua celebrazione.",
              "Künstlerische Dekorationen, abgestimmt auf den Anlass Ihrer Feier.",
            ),
          },
          {
            icon: "Waves", image: "/masaje.png",
            kicker: t("Bienestar", "Wellness", "Bien-être", "Benessere", "Wellness"),
            title: t("Rituales de relajación", "Relaxation Rituals", "Rituels de relaxation", "Rituali di relax", "Entspannungsrituale"),
            text: t(
              "Sumérgete en una experiencia de mimo consciente. Ofrecemos masajes de relajación y rituales de baño de espuma con productos 100 % naturales y biodegradables.",
              "Immerse yourself in a conscious pampering experience. We offer relaxation massages and bubble bath rituals using 100% natural and biodegradable products.",
              "Plongez dans une expérience de bien-être consciente. Nous proposons des massages de relaxation et des rituels de bain moussant avec des produits 100 % naturels et biodégradables.",
              "Immergiti in un'esperienza di coccole consapevoli. Offriamo massaggi rilassanti e rituali di bagno di schiuma con prodotti 100% naturali e biodegradabili.",
              "Tauchen Sie ein in bewusste Verwöhnmomente. Wir bieten Entspannungsmassagen und Schaumbad-Rituale mit 100 % natürlichen, biologisch abbaubaren Produkten.",
            ),
            bullets: same(""),
            chips: t(
              "Productos ecológicos\nEntorno seguro",
              "Eco-Friendly Products\nSafe Environment",
              "Produits écologiques\nEnvironnement sûr",
              "Prodotti ecologici\nAmbiente sicuro",
              "Umweltfreundliche Produkte\nSichere Umgebung",
            ),
            quote: same(""),
          },
        ], "bloque"),
      ],
    },
    {
      id: "safety",
      label: "Banner de seguridad",
      styled: true,
      fields: [
        text("title", "Título", t("Una experiencia segura y sin estrés", "A safe and stress-free experience", "Une expérience sûre et sans stress", "Un'esperienza sicura e senza stress", "Ein sicheres und stressfreies Erlebnis")),
        area("text", "Texto", t(
          "Todos nuestros servicios adicionales se prestan dentro del hotel, en un entorno urbano controlado, bien iluminado y seguro. Relájate por completo sabiendo que estás en la zona más segura de Leticia.",
          "All our additional services are provided within the hotel premises in a controlled, well-lit, and secure urban environment. You can relax completely, knowing you are in the safest area of Leticia.",
          "Tous nos services complémentaires sont fournis dans l'hôtel, dans un environnement urbain contrôlé, bien éclairé et sécurisé. Détendez-vous pleinement : vous êtes dans le quartier le plus sûr de Leticia.",
          "Tutti i nostri servizi aggiuntivi sono offerti all'interno dell'hotel, in un ambiente urbano controllato, ben illuminato e sicuro. Rilassati completamente sapendo di essere nella zona più sicura di Leticia.",
          "Alle unsere Zusatzleistungen werden im Hotel erbracht, in einem kontrollierten, gut beleuchteten und sicheren städtischen Umfeld. Entspannen Sie völlig – Sie sind im sichersten Viertel von Leticia.",
        )),
      ],
    },
    {
      id: "seo",
      label: "SEO de esta página",
      fields: seoFields(
        t("Servicios y experiencias privadas en Leticia", "Services & Private Experiences in Leticia", "Services et expériences privées à Leticia", "Servizi ed esperienze private a Leticia", "Leistungen & private Erlebnisse in Leticia"),
        t(
          "Cenas románticas, decoración temática y rituales de relajación en un hotel boutique seguro de Leticia, Amazonas.",
          "Romantic dinners, thematic decoration and relaxation rituals in a safe boutique hotel in Leticia, Amazonas.",
          "Dîners romantiques, décoration thématique et rituels de relaxation dans un hôtel boutique sûr de Leticia, Amazonas.",
          "Cene romantiche, decorazioni a tema e rituali di relax in un hotel boutique sicuro a Leticia, Amazonas.",
          "Romantische Dinner, thematische Dekoration und Entspannungsrituale in einem sicheren Boutique-Hotel in Leticia, Amazonas.",
        ),
      ),
    },
  ],
};

export const purposePage: PageDef = {
  id: "purpose",
  label: "Sostenibilidad y arte",
  path: "/purpose",
  sections: [
    {
      id: "hero",
      label: "Encabezado",
      styled: true,
      styleDefaults: { bgColor: "#fafafa", textColor: "#27272a" },
      fields: [
        icon("badgeIcon", "Ícono de la etiqueta", "TreeDeciduous"),
        text("badge", "Etiqueta", t("Negocio verde certificado", "Certified Green Business", "Entreprise verte certifiée", "Impresa Verde certificata", "Zertifiziertes Green Business")),
        text("title", "Título", t("Más allá del [[hospedaje]]", "Beyond [[Lodging]]", "Au-delà de l'[[hébergement]]", "Oltre l'[[alloggio]]", "Mehr als [[Unterkunft]]")),
        area("quote", "Frase", t(
          "Somos un espacio regenerativo donde el arte educa, la sostenibilidad transforma y cada visitante se convierte en parte activa del cuidado del territorio.",
          "We are a regenerative space where art educates, sustainability transforms, and every visitor becomes an active part of territorial care.",
          "Nous sommes un espace régénératif où l'art éduque, où la durabilité transforme et où chaque visiteur devient un acteur du soin du territoire.",
          "Siamo uno spazio rigenerativo dove l'arte educa, la sostenibilità trasforma e ogni visitatore diventa parte attiva della cura del territorio.",
          "Wir sind ein regenerativer Ort, an dem Kunst bildet, Nachhaltigkeit verwandelt und jeder Gast zum aktiven Teil der Fürsorge für die Region wird.",
        )),
      ],
    },
    {
      id: "pillars",
      label: "Los 3 pilares",
      styled: true,
      fields: [
        list("items", "Pilares", "title", [
          icon("icon", "Ícono", "Recycle"),
          text("title", "Título", same("")),
          area("text", "Texto", same("")),
        ], [
          { icon: "Recycle", title: t("Economía circular", "Circular Economy", "Économie circulaire", "Economia circolare", "Kreislaufwirtschaft"), text: t("Nacimos hace 15 años con el deseo de crear un espacio educativo. Transformamos los «residuos» en muebles artísticos de alto valor, reduciendo nuestra huella ambiental.", "We were born 15 years ago with the desire to create an educational space. We transform \"waste\" into high-value artistic furniture, reducing our environmental footprint.", "Nous sommes nés il y a 15 ans avec l'envie de créer un espace éducatif. Nous transformons les « déchets » en meubles artistiques de grande valeur, réduisant notre empreinte environnementale.", "Siamo nati 15 anni fa con il desiderio di creare uno spazio educativo. Trasformiamo i «rifiuti» in mobili artistici di grande valore, riducendo la nostra impronta ambientale.", "Wir sind vor 15 Jahren mit dem Wunsch entstanden, einen Bildungsraum zu schaffen. Wir verwandeln „Abfall“ in wertvolle Kunstmöbel und verringern so unseren ökologischen Fußabdruck.") },
          { icon: "Palette", title: t("Arte amazónico", "Amazonian Art", "Art amazonien", "Arte amazzonica", "Amazonische Kunst"), text: t("Nuestras 10 habitaciones tienen murales pintados a mano que cuentan historias mitológicas del Amazonas y conectan a los huéspedes con las raíces profundas del territorio.", "Our 10 rooms feature hand-painted murals that tell mythological stories of the Amazon, connecting our guests with the deep roots of the territory.", "Nos 10 chambres sont ornées de fresques peintes à la main qui racontent des histoires mythologiques de l'Amazonie et relient nos hôtes aux racines profondes du territoire.", "Le nostre 10 camere hanno murales dipinti a mano che raccontano storie mitologiche dell'Amazzonia e collegano gli ospiti alle radici profonde del territorio.", "Unsere 10 Zimmer zeigen handgemalte Wandbilder, die mythologische Geschichten des Amazonas erzählen und unsere Gäste mit den tiefen Wurzeln der Region verbinden.") },
          { icon: "Award", title: t("Calidad certificada", "Certified Quality", "Qualité certifiée", "Qualità certificata", "Zertifizierte Qualität"), text: t("Ganadores del Premio Nacional de Calidad Turística. Hacemos parte del programa Negocios Verdes de Colombia, que garantiza experiencias auténticas y conscientes.", "Winners of the National Tourism Quality Award. We are part of the Green Businesses program in Colombia, ensuring authentic and conscious experiences.", "Lauréats du Prix national de la qualité touristique. Nous faisons partie du programme Entreprises vertes de Colombie, qui garantit des expériences authentiques et conscientes.", "Vincitori del Premio Nazionale per la Qualità Turistica. Facciamo parte del programma Imprese Verdi della Colombia, che garantisce esperienze autentiche e consapevoli.", "Gewinner des Nationalen Tourismus-Qualitätspreises. Wir gehören zum kolumbianischen Programm „Green Businesses“, das authentische und bewusste Erlebnisse sichert.") },
        ], "pilar"),
      ],
    },
    {
      id: "impact",
      label: "Impacto visual",
      styled: true,
      styleDefaults: { bgColor: "#18181b", textColor: "#ffffff" },
      fields: [
        image("image", "Imagen", "/reciclaje.png"),
        text("title", "Título", t("Transformando residuos en belleza", "Transforming Waste into Beauty", "Transformer les déchets en beauté", "Trasformare i rifiuti in bellezza", "Abfall in Schönheit verwandeln")),
        list("items", "Puntos", "title", [
          text("title", "Título", same("")),
          area("text", "Texto", same("")),
        ], [
          { title: t("Mobiliario artesanal", "Artisan Furniture", "Mobilier artisanal", "Mobili artigianali", "Handwerkliche Möbel"), text: t("Cada cama y mesa de nuestro hotel boutique fue rescatada y transformada por manos locales.", "Every bed and table in our boutique hotel has been rescued and transformed by local hands.", "Chaque lit et chaque table de notre hôtel boutique a été sauvé et transformé par des mains locales.", "Ogni letto e tavolo del nostro hotel boutique è stato recuperato e trasformato da mani locali.", "Jedes Bett und jeder Tisch in unserem Boutique-Hotel wurde von lokalen Händen gerettet und verwandelt.") },
          { title: t("Educación ambiental", "Environmental Education", "Éducation environnementale", "Educazione ambientale", "Umweltbildung"), text: t("No solo hospedamos: inspiramos a los visitantes a comprender el poder del reciclaje y la valoración cultural.", "We don't just host; we inspire visitors to understand the power of recycling and cultural valuation.", "Nous ne faisons pas qu'héberger : nous inspirons nos visiteurs à comprendre le pouvoir du recyclage et de la valorisation culturelle.", "Non ci limitiamo a ospitare: ispiriamo i visitatori a comprendere il potere del riciclo e della valorizzazione culturale.", "Wir beherbergen nicht nur – wir inspirieren unsere Gäste, die Kraft von Recycling und kultureller Wertschätzung zu verstehen.") },
          { title: t("Refugio urbano seguro", "Safe Urban Haven", "Havre urbain sûr", "Rifugio urbano sicuro", "Sicherer urbaner Zufluchtsort"), text: t("«La seguridad también es sostenibilidad». Nuestra ubicación urbana te permite concentrarte en la experiencia, no en preocupaciones de seguridad.", "\"Security is also sustainability.\" Our urban location ensures you can focus on the experience, not on safety concerns.", "« La sécurité, c'est aussi la durabilité. » Notre emplacement urbain vous permet de vous concentrer sur l'expérience, pas sur la sécurité.", "«La sicurezza è anche sostenibilità.» La nostra posizione urbana ti permette di concentrarti sull'esperienza, non sulla sicurezza.", "„Sicherheit ist auch Nachhaltigkeit.“ Unsere urbane Lage lässt Sie sich auf das Erlebnis konzentrieren, nicht auf Sicherheitsfragen.") },
        ], "punto"),
      ],
    },
    {
      id: "cta",
      label: "Llamado a la acción",
      styled: true,
      fields: [
        icon("icon", "Ícono", "Lightbulb"),
        text("title", "Título", t("Sé parte del cambio", "Be part of the change", "Faites partie du changement", "Sii parte del cambiamento", "Werden Sie Teil des Wandels")),
        area("text", "Texto", t(
          "Tu estadía apoya la reforestación local y el mantenimiento de nuestros talleres de reciclaje creativo. Leticia es segura, hermosa y te está esperando.",
          "Your stay supports local reforestation and the maintenance of our creative recycling workshops. Leticia is safe, beautiful, and waiting for you.",
          "Votre séjour soutient le reboisement local et l'entretien de nos ateliers de recyclage créatif. Leticia est sûre, magnifique et vous attend.",
          "Il tuo soggiorno sostiene la riforestazione locale e la manutenzione dei nostri laboratori di riciclo creativo. Leticia è sicura, bellissima e ti aspetta.",
          "Ihr Aufenthalt unterstützt die lokale Aufforstung und den Betrieb unserer kreativen Recycling-Werkstätten. Leticia ist sicher, wunderschön und erwartet Sie.",
        )),
        text("button", "Botón", t("Reservar ahora", "Book Now", "Réserver", "Prenota ora", "Jetzt buchen")),
        url("href", "Enlace del botón", "/rooms"),
      ],
    },
    {
      id: "seo",
      label: "SEO de esta página",
      fields: seoFields(
        t("Sostenibilidad y arte amazónico", "Sustainability & Amazonian Art", "Durabilité et art amazonien", "Sostenibilità e arte amazzonica", "Nachhaltigkeit & amazonische Kunst"),
        t(
          "Economía circular, arte amazónico y calidad certificada: conoce el propósito de Ecohotel El Refugio en Leticia.",
          "Circular economy, Amazonian art and certified quality: discover the purpose of Ecohotel El Refugio in Leticia.",
          "Économie circulaire, art amazonien et qualité certifiée : découvrez la mission d'Ecohotel El Refugio à Leticia.",
          "Economia circolare, arte amazzonica e qualità certificata: scopri lo scopo di Ecohotel El Refugio a Leticia.",
          "Kreislaufwirtschaft, amazonische Kunst und zertifizierte Qualität: Entdecken Sie die Mission des Ecohotel El Refugio in Leticia.",
        ),
      ),
    },
  ],
};

export const contactPage: PageDef = {
  id: "contact",
  label: "Contacto",
  path: "/contact",
  sections: [
    {
      id: "header",
      label: "Encabezado",
      styled: true,
      styleDefaults: { bgColor: "#fafafa", textColor: "#18181b" },
      fields: [
        text("title", "Título", t("Ponte en [[contacto]]", "Get in [[Touch]]", "Prenez [[contact]]", "Mettiti in [[contatto]]", "Nehmen Sie [[Kontakt]] auf")),
        text("text", "Texto", t(
          "¿Listo para crear juntos una experiencia amazónica inolvidable? Estamos aquí para ayudarte a planear tu estadía segura y sostenible.",
          "Ready to co-create an unforgettable Amazonian experience? We are here to help you plan your safe and sustainable stay.",
          "Prêt à créer ensemble une expérience amazonienne inoubliable ? Nous sommes là pour vous aider à planifier votre séjour sûr et durable.",
          "Pronto a creare insieme un'esperienza amazzonica indimenticabile? Siamo qui per aiutarti a pianificare il tuo soggiorno sicuro e sostenibile.",
          "Bereit, gemeinsam ein unvergessliches Amazonas-Erlebnis zu gestalten? Wir helfen Ihnen gern bei der Planung Ihres sicheren, nachhaltigen Aufenthalts.",
        )),
      ],
    },
    {
      id: "info",
      label: "Información de contacto",
      description: "Teléfono, correo, dirección e Instagram se editan en «Sitio global → Marca y contacto».",
      styled: true,
      styleDefaults: { bgColor: "#ffffff", textColor: "#18181b" },
      fields: [
        text("heading", "Título", t("Información de contacto", "Contact Information", "Informations de contact", "Informazioni di contatto", "Kontaktinformationen")),
        text("phoneLabel", "Etiqueta teléfono", t("Teléfono y WhatsApp", "Phone & WhatsApp", "Téléphone et WhatsApp", "Telefono e WhatsApp", "Telefon & WhatsApp")),
        text("emailLabel", "Etiqueta correo", t("Correo", "Email", "E-mail", "Email", "E-Mail")),
        text("locationLabel", "Etiqueta ubicación", t("Ubicación", "Location", "Emplacement", "Posizione", "Standort")),
        text("locationNote", "Nota de ubicación", t("«Zona urbana segura con acceso pavimentado».", "\"Safe urban zone with paved access.\"", "« Zone urbaine sûre avec accès goudronné. »", "«Zona urbana sicura con accesso asfaltato.»", "„Sichere Stadtlage mit asphaltierter Zufahrt.“")),
        text("followLabel", "Etiqueta redes", t("Sigue nuestro viaje", "Follow our journey", "Suivez notre voyage", "Segui il nostro viaggio", "Folgen Sie unserer Reise")),
      ],
    },
    {
      id: "form",
      label: "Formulario de consulta",
      description: "Los mensajes recibidos aparecen en el menú «Mensajes».",
      styled: true,
      styleDefaults: { bgColor: "#18181b", textColor: "#ffffff" },
      fields: [
        text("title", "Título", t("¿Listo para visitarnos?", "Ready to visit?", "Prêt à nous rendre visite ?", "Pronto a farci visita?", "Bereit für Ihren Besuch?")),
        area("text", "Texto", t(
          "Seas viajero individual u operador turístico, ofrecemos tarifas preferenciales y material de apoyo para tu viaje.",
          "Whether you are an individual traveler or a tour operator, we offer preferential rates and support material for your trip.",
          "Que vous soyez voyageur individuel ou tour-opérateur, nous proposons des tarifs préférentiels et du matériel d'aide au voyage.",
          "Che tu sia un viaggiatore singolo o un tour operator, offriamo tariffe preferenziali e materiale di supporto per il tuo viaggio.",
          "Ob Einzelreisende oder Reiseveranstalter – wir bieten Vorzugspreise und Informationsmaterial für Ihre Reise.",
        )),
        text("namePlaceholder", "Campo nombre", t("Tu nombre", "Your Name", "Votre nom", "Il tuo nome", "Ihr Name")),
        text("emailPlaceholder", "Campo correo", t("Correo electrónico", "Email Address", "Adresse e-mail", "Indirizzo email", "E-Mail-Adresse")),
        text("messagePlaceholder", "Campo mensaje", t("Cuéntanos sobre tu viaje…", "Tell us about your trip...", "Parlez-nous de votre voyage…", "Raccontaci del tuo viaggio…", "Erzählen Sie uns von Ihrer Reise …")),
        text("button", "Botón enviar", t("Enviar consulta", "Send Inquiry", "Envoyer la demande", "Invia richiesta", "Anfrage senden")),
        text("sending", "Texto mientras envía", t("Enviando…", "Sending…", "Envoi…", "Invio…", "Wird gesendet …")),
        text("success", "Mensaje de éxito", t("¡Gracias! Recibimos tu mensaje y te responderemos pronto.", "Thank you! We received your message and will reply soon.", "Merci ! Nous avons bien reçu votre message et vous répondrons bientôt.", "Grazie! Abbiamo ricevuto il tuo messaggio e ti risponderemo presto.", "Vielen Dank! Wir haben Ihre Nachricht erhalten und melden uns bald.")),
        text("error", "Mensaje de error", t("No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos por WhatsApp.", "We could not send your message. Please try again or write to us on WhatsApp.", "Nous n'avons pas pu envoyer votre message. Réessayez ou écrivez-nous sur WhatsApp.", "Non siamo riusciti a inviare il messaggio. Riprova o scrivici su WhatsApp.", "Ihre Nachricht konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder schreiben Sie uns über WhatsApp.")),
      ],
    },
    {
      id: "seo",
      label: "SEO de esta página",
      fields: seoFields(
        t("Contacto y ubicación en Leticia", "Contact & Location in Leticia", "Contact et emplacement à Leticia", "Contatti e posizione a Leticia", "Kontakt & Lage in Leticia"),
        t(
          "Escríbenos por WhatsApp o correo para planear tu estadía en Ecohotel El Refugio, en la zona urbana segura de Leticia, Amazonas.",
          "Write to us on WhatsApp or email to plan your stay at Ecohotel El Refugio, in the safe urban area of Leticia, Amazonas.",
          "Écrivez-nous sur WhatsApp ou par e-mail pour planifier votre séjour à l'Ecohotel El Refugio, dans le quartier urbain sûr de Leticia, Amazonas.",
          "Scrivici su WhatsApp o via email per pianificare il tuo soggiorno all'Ecohotel El Refugio, nella zona urbana sicura di Leticia, Amazonas.",
          "Schreiben Sie uns per WhatsApp oder E-Mail, um Ihren Aufenthalt im Ecohotel El Refugio in der sicheren Stadtlage von Leticia, Amazonas, zu planen.",
        ),
      ),
    },
  ],
};
