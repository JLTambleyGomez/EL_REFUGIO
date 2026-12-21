import type { CSSProperties, ElementType, ReactNode } from "react";
import type { Cms } from "@/lib/cms/content";
import { fontStack } from "@/lib/cms/fontOptions";
import { CmsImage, CmsVideo } from "./CmsMedia";

const paddingMap = { none: "0rem", sm: "3rem", md: "5rem", lg: "7rem", xl: "10rem" } as const;

interface Props {
  cms: Cms;
  /** Clave de la sección, ej. "home.hero". */
  id: string;
  as?: ElementType;
  className?: string;
  /** Clases del contenedor interno (por encima del fondo y el overlay). */
  innerClassName?: string;
  children: ReactNode;
}

/**
 * Envuelve una sección aplicando lo que el panel haya configurado:
 * color/imagen/video de fondo, capa oscura, color de texto, fuentes, acento, espaciado y visibilidad.
 */
export default function CmsSection({ cms, id, as: Tag = "section", className = "", innerClassName = "", children }: Props) {
  const s = cms.style(id);
  if (s.hidden) return null;

  const style: Record<string, string | number | undefined> = {};
  if (s.bgColor) style.backgroundColor = s.bgColor;
  if (s.textColor) style["--section-text"] = s.textColor;
  if (s.accentColor) style["--accent"] = s.accentColor;
  const heading = fontStack(s.fontHeading);
  const body = fontStack(s.fontBody);
  if (heading) style["--font-heading-stack"] = heading;
  if (body) { style["--font-body-stack"] = body; style.fontFamily = body; }
  if (s.paddingY) { style.paddingTop = paddingMap[s.paddingY]; style.paddingBottom = paddingMap[s.paddingY]; }

  const hasBackdrop = !!(s.bgImage || s.bgVideo);

  return (
    <Tag
      id={id.replace(/\./g, "-")}
      data-text-override={s.textColor ? "" : undefined}
      className={`relative ${hasBackdrop ? "overflow-hidden" : ""} ${className}`}
      style={style as CSSProperties}
    >
      {s.bgImage && (
        <div className="absolute inset-0" aria-hidden="true">
          <CmsImage src={s.bgImage} alt="" className="object-cover" sizes="100vw" />
        </div>
      )}
      {s.bgVideo && <CmsVideo src={s.bgVideo} className="absolute inset-0 h-full w-full object-cover" />}
      {hasBackdrop && s.overlayColor && (s.overlayOpacity ?? 0) > 0 && (
        <div
          className="absolute inset-0"
          aria-hidden="true"
          style={{ backgroundColor: s.overlayColor, opacity: (s.overlayOpacity ?? 0) / 100 }}
        />
      )}
      <div className={`relative z-10 ${innerClassName}`}>{children}</div>
    </Tag>
  );
}
