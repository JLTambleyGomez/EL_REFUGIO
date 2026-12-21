// Carga las traducciones (en, fr, it, de) de las habitaciones y servicios existentes.
// Es idempotente: solo escribe donde `translations` está vacío, así que no pisa lo que edites en el panel.
// Uso: node prisma/seed-translations.mjs
import "dotenv/config";
import pg from "pg";

const langs4 = (en, fr, it, de) => ({ en, fr, it, de });
const tr = (name, description) => ({ name, ...(description && { description }) });

const rooms = {
  1: langs4(
    tr("AMAZONIAN CULTURAL EXPERIENCE (PREMIUM)", "(Themed Rooms)\nInspired by indigenous worldview, biodiversity and Amazonian art, and conceived under the principles of regenerative tourism. Every detail invites guests to connect with the territory, promoting cultural appreciation, the local economy and environmental conservation. Here, lodging becomes a transformative experience where rest, culture and sustainability come together to create a positive impact in the Amazon."),
    tr("EXPÉRIENCE CULTURELLE AMAZONIENNE (PREMIUM)", "(Chambres thématiques)\nInspirées de la cosmovision indigène, de la biodiversité et de l'art amazonien, et conçues selon les principes du tourisme régénératif. Chaque détail invite le voyageur à se relier au territoire, en valorisant la culture, l'économie locale et la préservation de l'environnement. Ici, l'hébergement devient une expérience transformatrice où repos, culture et durabilité s'unissent pour générer un impact positif en Amazonie."),
    tr("ESPERIENZA CULTURALE AMAZZONICA (PREMIUM)", "(Camere a tema)\nIspirate alla cosmovisione indigena, alla biodiversità e all'arte amazzonica, e ideate secondo i principi del turismo rigenerativo. Ogni dettaglio invita l'ospite a connettersi con il territorio, promuovendo la valorizzazione culturale, l'economia locale e la tutela dell'ambiente. Qui l'alloggio diventa un'esperienza trasformativa in cui riposo, cultura e sostenibilità si uniscono per generare un impatto positivo in Amazzonia."),
    tr("AMAZONISCHES KULTURERLEBNIS (PREMIUM)", "(Themenzimmer)\nInspiriert von der indigenen Weltsicht, der Artenvielfalt und der amazonischen Kunst und gestaltet nach den Prinzipien des regenerativen Tourismus. Jedes Detail lädt die Gäste ein, sich mit der Region zu verbinden – und fördert die Wertschätzung der Kultur, die lokale Wirtschaft und den Umweltschutz. Hier wird die Unterkunft zu einem verwandelnden Erlebnis, in dem Erholung, Kultur und Nachhaltigkeit zusammenfinden und eine positive Wirkung im Amazonas entfalten."),
  ),
  2: langs4(
    tr("AMAZONIAN FAMILY ROOM", "Sharing the experience with purpose\nSpacious rooms designed for families and groups who want to experience the Amazon in a conscious way. Eco-design, creative reuse and cultural details create a warm, functional and authentic atmosphere. Every stay promotes regenerative tourism that boosts the local economy, cultural appreciation and environmental conservation, turning the trip into a shared experience with meaning."),
    tr("CHAMBRE FAMILIALE AMAZONIENNE", "Partager l'expérience avec un but\nDes chambres spacieuses pensées pour les familles et les groupes qui souhaitent vivre l'Amazonie de façon consciente. L'éco-conception, le réemploi créatif et les détails culturels créent une ambiance chaleureuse, fonctionnelle et authentique. Chaque séjour encourage un tourisme régénératif qui soutient l'économie locale, la valorisation culturelle et la préservation de l'environnement, faisant du voyage une expérience partagée qui a du sens."),
    tr("CAMERA FAMILIARE AMAZZONICA", "Condividere l'esperienza con uno scopo\nCamere spaziose pensate per famiglie e gruppi che desiderano vivere l'Amazzonia in modo consapevole. L'eco-design, il riuso creativo e i dettagli culturali creano un ambiente caldo, funzionale e autentico. Ogni soggiorno promuove un turismo rigenerativo che sostiene l'economia locale, la valorizzazione culturale e la tutela dell'ambiente, trasformando il viaggio in un'esperienza condivisa e piena di significato."),
    tr("AMAZONISCHES FAMILIENZIMMER", "Das Erlebnis mit Sinn teilen\nGeräumige Zimmer für Familien und Gruppen, die den Amazonas bewusst erleben möchten. Ökodesign, kreative Wiederverwendung und kulturelle Details schaffen eine warme, funktionale und authentische Atmosphäre. Jeder Aufenthalt fördert einen regenerativen Tourismus, der die lokale Wirtschaft, die Wertschätzung der Kultur und den Umweltschutz stärkt – und die Reise zu einem gemeinsamen Erlebnis mit Bedeutung macht."),
  ),
  3: langs4(
    tr("NATURAL COMFORT", "(Eco Junior / Bioclimatic)\nThe Natural Comfort rooms combine natural ventilation, reclaimed materials and eco-design details that create a cool, calm and authentic atmosphere. Here, comfort is not just physical ease, but a conscious experience that connects guests with the territory, promoting regenerative tourism practices. It is the ideal balance for those seeking well-being, authenticity and a responsible way of experiencing the destination."),
    tr("CONFORT NATUREL", "(Éco Junior / Bioclimatique)\nLes chambres Confort Naturel allient ventilation naturelle, matériaux récupérés et éléments d'éco-conception pour une ambiance fraîche, paisible et authentique. Ici, le confort n'est pas seulement physique : c'est une expérience consciente qui relie l'hôte au territoire, en encourageant des pratiques de tourisme régénératif. C'est l'équilibre idéal pour qui recherche bien-être, authenticité et une manière responsable de vivre la destination."),
    tr("COMFORT NATURALE", "(Eco Junior / Bioclimatica)\nLe camere Comfort Naturale uniscono ventilazione naturale, materiali di recupero e dettagli di eco-design che creano un ambiente fresco, tranquillo e autentico. Qui il comfort non è solo benessere fisico, ma un'esperienza consapevole che collega l'ospite al territorio, promuovendo pratiche di turismo rigenerativo. È l'equilibrio ideale per chi cerca benessere, autenticità e un modo responsabile di vivere la destinazione."),
    tr("NATÜRLICHER KOMFORT", "(Eco Junior / Bioklimatisch)\nDie Zimmer „Natürlicher Komfort“ verbinden natürliche Belüftung, wiederverwendete Materialien und Ökodesign-Details zu einer kühlen, ruhigen und authentischen Atmosphäre. Komfort bedeutet hier nicht nur körperliches Wohlbefinden, sondern ein bewusstes Erlebnis, das die Gäste mit der Region verbindet und regenerative Tourismuspraktiken fördert. Das ideale Gleichgewicht für alle, die Wohlbefinden, Authentizität und eine verantwortungsvolle Art des Reisens suchen."),
  ),
};

// La descripción del WiFi (id 2) contiene la clave de la red: no se traduce.
const services = {
  1: langs4(tr("Relaxing Massage", "Relaxing massage for two in the duo room."), tr("Massage relaxant", "Massage relaxant pour deux dans la chambre duo."), tr("Massaggio rilassante", "Massaggio rilassante per due nella camera duo."), tr("Entspannungsmassage", "Entspannungsmassage für zwei im Duo-Zimmer.")),
  2: langs4(tr("WiFi"), tr("WiFi"), tr("WiFi"), tr("WLAN")),
  3: langs4(tr("Air Conditioning", "Air conditioning - air cooler"), tr("Climatisation", "Climatisation - rafraîchisseur d'air"), tr("Aria condizionata", "Aria condizionata - air cooler"), tr("Klimaanlage", "Klimaanlage - Luftkühler")),
  4: langs4(tr("Television", "Satellite TV"), tr("Télévision", "Télévision par satellite"), tr("Televisione", "TV satellitare"), tr("Fernseher", "Satellitenfernsehen")),
  5: langs4(tr("Wardrobe", "Wardrobe to store your belongings"), tr("Armoire", "Armoire pour ranger vos affaires"), tr("Armadio", "Armadio per riporre i tuoi effetti personali"), tr("Kleiderschrank", "Kleiderschrank für Ihre Sachen")),
  6: langs4(tr("Pantry", "Pantry to store your provisions"), tr("Garde-manger", "Garde-manger pour vos provisions"), tr("Dispensa", "Dispensa per le tue provviste"), tr("Vorratsschrank", "Vorratsschrank für Ihre Lebensmittel")),
  7: langs4(tr("Desk", "Desk ideal for office work"), tr("Bureau", "Bureau idéal pour le travail"), tr("Scrivania", "Scrivania ideale per il lavoro d'ufficio"), tr("Schreibtisch", "Schreibtisch, ideal für Büroarbeit")),
  8: langs4(tr("Romantic Decoration", "Decoration with rose petals, candles, chocolates and bath bombs."), tr("Décoration romantique", "Décoration avec pétales de rose, bougies, chocolats et bombes de bain."), tr("Decorazione romantica", "Decorazione con petali di rosa, candele, cioccolatini e bombe da bagno."), tr("Romantische Dekoration", "Dekoration mit Rosenblättern, Kerzen, Pralinen und Badebomben.")),
  9: langs4(tr("Romantic Dinner", "Amazonian-style dinner for two in an intimate setting."), tr("Dîner romantique", "Dîner amazonien pour deux dans une ambiance intime."), tr("Cena romantica", "Cena in stile amazzonico per due in un ambiente intimo."), tr("Romantisches Abendessen", "Abendessen für zwei im amazonischen Stil in intimer Atmosphäre.")),
  10: langs4(tr("Breakfast", "Regional Amazonian breakfast with a hot drink, fresh juice and traditional dishes made with local products, promoting the region's gastronomy and economy."), tr("Petit-déjeuner", "Petit-déjeuner régional amazonien avec boisson chaude, jus frais et préparations traditionnelles à base de produits locaux, valorisant la gastronomie et l'économie du territoire."), tr("Colazione", "Colazione regionale amazzonica con bevanda calda, succo naturale e preparazioni tradizionali a base di prodotti locali, che valorizza la gastronomia e l'economia del territorio."), tr("Frühstück", "Regionales amazonisches Frühstück mit Heißgetränk, frischem Saft und traditionellen Gerichten aus lokalen Produkten – zur Förderung von Gastronomie und Wirtschaft der Region.")),
  11: langs4(tr("Hotel Insurance", "Hotel insurance included"), tr("Assurance hôtelière", "Assurance hôtelière incluse"), tr("Assicurazione alberghiera", "Assicurazione alberghiera inclusa"), tr("Hotelversicherung", "Hotelversicherung inklusive")),
  12: langs4(tr("Daily Cleaning", "Daily cleaning of your room."), tr("Ménage quotidien", "Ménage quotidien de votre chambre."), tr("Pulizia giornaliera", "Pulizia giornaliera della tua camera."), tr("Tägliche Reinigung", "Tägliche Reinigung Ihres Zimmers.")),
  13: langs4(tr("Shelving", "Shelf"), tr("Étagère", "Étagère"), tr("Scaffale", "Mensola"), tr("Regal", "Regal")),
  14: langs4(tr("Luggage Storage", "Storage for suitcases if needed"), tr("Consigne à bagages", "Consigne pour valises si nécessaire"), tr("Deposito bagagli", "Deposito per valigie se necessario"), tr("Gepäckaufbewahrung", "Aufbewahrung für Koffer bei Bedarf")),
  15: langs4(tr("Laundry", "Laundry"), tr("Blanchisserie", "Blanchisserie"), tr("Lavanderia", "Lavanderia"), tr("Wäscheservice", "Wäscheservice")),
  16: langs4(tr("Fan", "Natural ventilation."), tr("Ventilateur", "Ventilation naturelle."), tr("Ventilatore", "Ventilazione naturale."), tr("Ventilator", "Natürliche Belüftung.")),
};

const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await client.connect();

let updated = 0;
for (const [table, data] of [["Room", rooms], ["Service", services]]) {
  for (const [id, langs] of Object.entries(data)) {
    const res = await client.query(
      `UPDATE "${table}" SET translations = $1::jsonb WHERE id = $2 AND translations IS NULL`,
      [JSON.stringify(langs), Number(id)],
    );
    updated += res.rowCount;
  }
}
console.log(`Traducciones cargadas en ${updated} registros (los que ya tenían traducciones se respetaron).`);
await client.end();
