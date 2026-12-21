import type { Locale } from "@/lib/i18n/config";

type Dict = {
  room: string; dates: string; guests: string; guest: string; guestsN: string; nights: string; night: string;
  checkIn: string; checkOut: string; selectDates: string; selectCheckOut: string; checkInReady: string; perNight: string; total: string;
  continue: string; back: string; yourData: string; name: string; email: string; phone: string; pay: string; paying: string;
  secure: string; summary: string; loadingCal: string; calError: string; taken: string; invalid: string; server: string;
  rate: string; notConfigured: string; noPrice: string; alsoOn: string; legend: string; unavailable: string;
  maxNights: string; whatsapp: string; holdNote: string; months: string[]; days: string[]; prev: string; next: string; close: string;
  resultOkTitle: string; resultOkText: string; resultPendingTitle: string; resultPendingText: string; resultFailTitle: string;
  resultFailText: string; resultUnknownTitle: string; resultUnknownText: string; backHome: string; tryAgain: string; order: string;
};

const es: Dict = {
  room: "Habitación", dates: "Fechas", guests: "Huéspedes", guest: "huésped", guestsN: "huéspedes", nights: "noches", night: "noche",
  checkIn: "Entrada", checkOut: "Salida", selectDates: "Elige tu fecha de entrada", selectCheckOut: "Ahora elige tu fecha de salida",
  checkInReady: "¡Check-in listo para el {date}! Ahora elige tu fecha de salida.",
  perNight: "por noche", total: "Total", continue: "Continuar", back: "Atrás", yourData: "Tus datos", name: "Nombre completo",
  email: "Correo electrónico", phone: "Celular / WhatsApp", pay: "Pagar", paying: "Preparando pago…",
  secure: "Pago seguro con Bold · tarjetas, PSE, Nequi y más", summary: "Resumen", loadingCal: "Cargando disponibilidad…",
  calError: "No pudimos cargar la disponibilidad. Intenta de nuevo.", taken: "Esas fechas se acaban de ocupar. Elige otras.",
  invalid: "Revisa las fechas y tus datos.", server: "Algo salió mal. Intenta de nuevo en un momento.",
  rate: "Demasiados intentos. Espera unos minutos.", notConfigured: "El pago en línea no está disponible por ahora. Escríbenos por WhatsApp.",
  noPrice: "Esta habitación no tiene tarifa en línea. Escríbenos por WhatsApp.", alsoOn: "También en", legend: "No disponible",
  unavailable: "No disponible", maxNights: "Máximo {n} noches por reserva.", whatsapp: "¿Prefieres reservar por WhatsApp?",
  holdNote: "Retenemos tus fechas 30 minutos mientras pagas.",
  months: ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"],
  days: ["L","M","M","J","V","S","D"], prev: "Mes anterior", next: "Mes siguiente", close: "Cerrar",
  resultOkTitle: "¡Reserva confirmada!", resultOkText: "Tu pago fue aprobado y tu reserva está confirmada. Te enviaremos un correo de confirmación a {email}.",
  resultPendingTitle: "Estamos confirmando tu pago", resultPendingText: "Puede tardar unos minutos. Recibirás un correo cuando esté listo.",
  resultFailTitle: "El pago no se completó", resultFailText: "No se hizo ningún cobro. Puedes intentarlo de nuevo.",
  resultUnknownTitle: "No encontramos esa reserva", resultUnknownText: "Si pagaste, escríbenos por WhatsApp con tu número de orden.",
  backHome: "Volver al inicio", tryAgain: "Intentar de nuevo", order: "Orden",
};

const en: Dict = {
  room: "Room", dates: "Dates", guests: "Guests", guest: "guest", guestsN: "guests", nights: "nights", night: "night",
  checkIn: "Check-in", checkOut: "Check-out", selectDates: "Pick your check-in date", selectCheckOut: "Now pick your check-out date",
  checkInReady: "Check-in set for {date}. Now pick your check-out date.",
  perNight: "per night", total: "Total", continue: "Continue", back: "Back", yourData: "Your details", name: "Full name",
  email: "Email", phone: "Mobile / WhatsApp", pay: "Pay", paying: "Preparing payment…",
  secure: "Secure payment with Bold · cards, PSE, Nequi and more", summary: "Summary", loadingCal: "Loading availability…",
  calError: "We couldn't load availability. Please try again.", taken: "Those dates were just taken. Please pick others.",
  invalid: "Please check your dates and details.", server: "Something went wrong. Please try again in a moment.",
  rate: "Too many attempts. Please wait a few minutes.", notConfigured: "Online payment isn't available right now. Message us on WhatsApp.",
  noPrice: "This room has no online rate. Message us on WhatsApp.", alsoOn: "Also on", legend: "Unavailable",
  unavailable: "Unavailable", maxNights: "Maximum {n} nights per booking.", whatsapp: "Prefer to book on WhatsApp?",
  holdNote: "We hold your dates for 30 minutes while you pay.",
  months: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  days: ["M","T","W","T","F","S","S"], prev: "Previous month", next: "Next month", close: "Close",
  resultOkTitle: "Booking confirmed!", resultOkText: "Your payment was approved and your booking is confirmed. We'll send a confirmation email to {email}.",
  resultPendingTitle: "We're confirming your payment", resultPendingText: "It can take a few minutes. You'll get an email when it's ready.",
  resultFailTitle: "Payment wasn't completed", resultFailText: "You haven't been charged. You can try again.",
  resultUnknownTitle: "We couldn't find that booking", resultUnknownText: "If you paid, message us on WhatsApp with your order number.",
  backHome: "Back to home", tryAgain: "Try again", order: "Order",
};

const fr: Dict = {
  room: "Chambre", dates: "Dates", guests: "Personnes", guest: "personne", guestsN: "personnes", nights: "nuits", night: "nuit",
  checkIn: "Arrivée", checkOut: "Départ", selectDates: "Choisissez votre date d'arrivée", selectCheckOut: "Choisissez maintenant votre date de départ",
  checkInReady: "Arrivée fixée au {date}. Choisissez maintenant votre date de départ.",
  perNight: "par nuit", total: "Total", continue: "Continuer", back: "Retour", yourData: "Vos informations", name: "Nom complet",
  email: "E-mail", phone: "Mobile / WhatsApp", pay: "Payer", paying: "Préparation du paiement…",
  secure: "Paiement sécurisé avec Bold · cartes, PSE, Nequi et plus", summary: "Récapitulatif", loadingCal: "Chargement des disponibilités…",
  calError: "Impossible de charger les disponibilités. Réessayez.", taken: "Ces dates viennent d'être prises. Choisissez-en d'autres.",
  invalid: "Vérifiez vos dates et vos informations.", server: "Une erreur est survenue. Réessayez dans un instant.",
  rate: "Trop de tentatives. Patientez quelques minutes.", notConfigured: "Le paiement en ligne est indisponible. Écrivez-nous sur WhatsApp.",
  noPrice: "Cette chambre n'a pas de tarif en ligne. Écrivez-nous sur WhatsApp.", alsoOn: "Aussi sur", legend: "Indisponible",
  unavailable: "Indisponible", maxNights: "Maximum {n} nuits par réservation.", whatsapp: "Vous préférez réserver sur WhatsApp ?",
  holdNote: "Nous retenons vos dates 30 minutes pendant le paiement.",
  months: ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
  days: ["L","M","M","J","V","S","D"], prev: "Mois précédent", next: "Mois suivant", close: "Fermer",
  resultOkTitle: "Réservation confirmée !", resultOkText: "Votre paiement a été approuvé et votre réservation est confirmée. Nous vous enverrons un e-mail de confirmation à {email}.",
  resultPendingTitle: "Nous confirmons votre paiement", resultPendingText: "Cela peut prendre quelques minutes. Vous recevrez un e-mail.",
  resultFailTitle: "Le paiement n'a pas abouti", resultFailText: "Aucun débit n'a été effectué. Vous pouvez réessayer.",
  resultUnknownTitle: "Réservation introuvable", resultUnknownText: "Si vous avez payé, écrivez-nous sur WhatsApp avec votre numéro de commande.",
  backHome: "Retour à l'accueil", tryAgain: "Réessayer", order: "Commande",
};

const it: Dict = {
  room: "Camera", dates: "Date", guests: "Ospiti", guest: "ospite", guestsN: "ospiti", nights: "notti", night: "notte",
  checkIn: "Arrivo", checkOut: "Partenza", selectDates: "Scegli la data di arrivo", selectCheckOut: "Ora scegli la data di partenza",
  checkInReady: "Arrivo fissato per il {date}. Ora scegli la data di partenza.",
  perNight: "a notte", total: "Totale", continue: "Continua", back: "Indietro", yourData: "I tuoi dati", name: "Nome completo",
  email: "Email", phone: "Cellulare / WhatsApp", pay: "Paga", paying: "Preparazione del pagamento…",
  secure: "Pagamento sicuro con Bold · carte, PSE, Nequi e altro", summary: "Riepilogo", loadingCal: "Caricamento disponibilità…",
  calError: "Impossibile caricare la disponibilità. Riprova.", taken: "Queste date sono appena state prese. Sceglierne altre.",
  invalid: "Controlla le date e i tuoi dati.", server: "Qualcosa è andato storto. Riprova tra un momento.",
  rate: "Troppi tentativi. Attendi qualche minuto.", notConfigured: "Il pagamento online non è disponibile. Scrivici su WhatsApp.",
  noPrice: "Questa camera non ha una tariffa online. Scrivici su WhatsApp.", alsoOn: "Anche su", legend: "Non disponibile",
  unavailable: "Non disponibile", maxNights: "Massimo {n} notti per prenotazione.", whatsapp: "Preferisci prenotare su WhatsApp?",
  holdNote: "Teniamo le tue date per 30 minuti durante il pagamento.",
  months: ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"],
  days: ["L","M","M","G","V","S","D"], prev: "Mese precedente", next: "Mese successivo", close: "Chiudi",
  resultOkTitle: "Prenotazione confermata!", resultOkText: "Il pagamento è stato approvato e la prenotazione è confermata. Ti invieremo un'email di conferma a {email}.",
  resultPendingTitle: "Stiamo confermando il pagamento", resultPendingText: "Può richiedere qualche minuto. Riceverai un'email.",
  resultFailTitle: "Pagamento non completato", resultFailText: "Non è stato addebitato nulla. Puoi riprovare.",
  resultUnknownTitle: "Prenotazione non trovata", resultUnknownText: "Se hai pagato, scrivici su WhatsApp con il numero d'ordine.",
  backHome: "Torna alla home", tryAgain: "Riprova", order: "Ordine",
};

const de: Dict = {
  room: "Zimmer", dates: "Daten", guests: "Gäste", guest: "Gast", guestsN: "Gäste", nights: "Nächte", night: "Nacht",
  checkIn: "Anreise", checkOut: "Abreise", selectDates: "Wählen Sie Ihr Anreisedatum", selectCheckOut: "Wählen Sie nun Ihr Abreisedatum",
  checkInReady: "Anreise am {date} bestätigt. Wählen Sie nun Ihr Abreisedatum.",
  perNight: "pro Nacht", total: "Gesamt", continue: "Weiter", back: "Zurück", yourData: "Ihre Daten", name: "Vollständiger Name",
  email: "E-Mail", phone: "Mobil / WhatsApp", pay: "Bezahlen", paying: "Zahlung wird vorbereitet…",
  secure: "Sichere Zahlung mit Bold · Karten, PSE, Nequi und mehr", summary: "Zusammenfassung", loadingCal: "Verfügbarkeit wird geladen…",
  calError: "Verfügbarkeit konnte nicht geladen werden. Bitte erneut versuchen.", taken: "Diese Daten wurden gerade vergeben. Bitte andere wählen.",
  invalid: "Bitte Daten und Angaben prüfen.", server: "Etwas ist schiefgelaufen. Bitte gleich erneut versuchen.",
  rate: "Zu viele Versuche. Bitte einige Minuten warten.", notConfigured: "Online-Zahlung ist derzeit nicht verfügbar. Schreiben Sie uns per WhatsApp.",
  noPrice: "Für dieses Zimmer gibt es keinen Online-Preis. Schreiben Sie uns per WhatsApp.", alsoOn: "Auch auf", legend: "Nicht verfügbar",
  unavailable: "Nicht verfügbar", maxNights: "Maximal {n} Nächte pro Buchung.", whatsapp: "Lieber per WhatsApp buchen?",
  holdNote: "Wir halten Ihre Daten 30 Minuten während der Zahlung.",
  months: ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],
  days: ["M","D","M","D","F","S","S"], prev: "Vorheriger Monat", next: "Nächster Monat", close: "Schließen",
  resultOkTitle: "Buchung bestätigt!", resultOkText: "Ihre Zahlung wurde genehmigt und Ihre Buchung ist bestätigt. Wir senden Ihnen eine Bestätigungs-E-Mail an {email}.",
  resultPendingTitle: "Wir bestätigen Ihre Zahlung", resultPendingText: "Das kann einige Minuten dauern. Sie erhalten eine E-Mail.",
  resultFailTitle: "Zahlung nicht abgeschlossen", resultFailText: "Es wurde nichts abgebucht. Sie können es erneut versuchen.",
  resultUnknownTitle: "Buchung nicht gefunden", resultUnknownText: "Falls Sie bezahlt haben, schreiben Sie uns per WhatsApp mit Ihrer Bestellnummer.",
  backHome: "Zur Startseite", tryAgain: "Erneut versuchen", order: "Bestellung",
};

const dicts: Record<Locale, Dict> = { es, en, fr, it, de };

export const bookingStrings = (locale: Locale): Dict => dicts[locale] ?? es;
export type BookingStrings = Dict;
