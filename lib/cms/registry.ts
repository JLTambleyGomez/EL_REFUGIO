import { sitePage } from "./defaults/site";
import { homePage } from "./defaults/home";
import { roomsPage, servicesPage, purposePage, contactPage } from "./defaults/pages";
import type { FieldDef, PageDef, SectionDef } from "./types";

export const pages: PageDef[] = [sitePage, homePage, roomsPage, servicesPage, purposePage, contactPage];

export const fieldKey = (page: string, section: string, field: string) => `${page}.${section}.${field}`;
export const styleKey = (page: string, section: string) => `${page}.${section}.$style`;

interface Located {
  page: PageDef;
  section: SectionDef;
  field: FieldDef;
}

const fieldIndex = new Map<string, Located>();
const sectionIndex = new Map<string, { page: PageDef; section: SectionDef }>();

for (const page of pages) {
  for (const section of page.sections) {
    sectionIndex.set(`${page.id}.${section.id}`, { page, section });
    for (const field of section.fields) {
      fieldIndex.set(fieldKey(page.id, section.id, field.key), { page, section, field });
    }
  }
}

export const findField = (key: string) => fieldIndex.get(key);
export const findSection = (sectionKey: string) => sectionIndex.get(sectionKey);
export const findPage = (id: string) => pages.find((p) => p.id === id);

/** ¿Es una clave de contenido válida (campo o estilo de sección)? */
export function isValidKey(key: string): boolean {
  if (fieldIndex.has(key)) return true;
  if (key.endsWith(".$style")) return sectionIndex.get(key.slice(0, -".$style".length))?.section.styled === true;
  return false;
}
