import {
  Geist, Geist_Mono, Inter, Montserrat, Poppins, Playfair_Display,
  Cormorant_Garamond, Lora, Merriweather, Dancing_Script,
} from "next/font/google";

// next/font exige opciones literales en cada llamada.
// preload:false evita descargar fuentes que ninguna sección usa; el navegador solo baja las que se aplican.
const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap", preload: false });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap", preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], display: "swap", preload: false });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], display: "swap", preload: false, weight: ["300", "400", "500", "600", "700", "800"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap", preload: false });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], display: "swap", preload: false, weight: ["300", "400", "500", "600", "700"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], display: "swap", preload: false });
const merriweather = Merriweather({ variable: "--font-merriweather", subsets: ["latin"], display: "swap", preload: false, weight: ["300", "400", "700", "900"] });
const dancing = Dancing_Script({ variable: "--font-dancing", subsets: ["latin"], display: "swap", preload: false });

export const fontVariablesClass = [
  geist, geistMono, inter, montserrat, poppins, playfair, cormorant, lora, merriweather, dancing,
].map((f) => f.variable).join(" ");
