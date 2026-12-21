import type { Locale } from "@/lib/i18n/config";

export type L = Record<Locale, string>;

export type FieldType =
  | "text"
  | "textarea"
  | "image"
  | "video"
  | "color"
  | "url"
  | "icon"
  | "select"
  | "list";

export interface Option {
  value: string;
  label: string;
}

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  /** text/textarea: un valor por idioma. */
  localized?: boolean;
  hint?: string;
  options?: Option[];
  /** Valor por defecto: L si es localizado, string si no, array de ítems si es lista. */
  default: unknown;
  /** list: campos de cada ítem. */
  fields?: FieldDef[];
  /** list: nombre del campo que sirve de título del ítem en el editor. */
  itemTitle?: string;
  itemLabel?: string;
}

export interface SectionDef {
  id: string;
  label: string;
  description?: string;
  /** La sección admite estilos (fondo, video, color, fuente...). */
  styled?: boolean;
  /** Limita las opciones de estilo que muestra el panel (por defecto, todas). */
  styleOptions?: Array<keyof SectionStyle>;
  /** Estilo inicial de la sección (ej. el video del hero). */
  styleDefaults?: SectionStyle;
  fields: FieldDef[];
}

export interface PageDef {
  id: string;
  label: string;
  /** Ruta pública sin idioma, ej. "/rooms". "" es el inicio. */
  path: string;
  sections: SectionDef[];
}

export interface SectionStyle {
  bgColor?: string;
  bgImage?: string;
  bgVideo?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  textColor?: string;
  accentColor?: string;
  fontHeading?: string;
  fontBody?: string;
  paddingY?: "none" | "sm" | "md" | "lg" | "xl";
  hidden?: boolean;
}

export type ListItem = { id: string } & Record<string, unknown>;
