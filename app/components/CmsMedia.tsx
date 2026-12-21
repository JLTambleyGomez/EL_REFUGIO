import Image from "next/image";
import type { CSSProperties } from "react";

const optimizable = (src: string) => src.startsWith("/") || src.startsWith("https://res.cloudinary.com/");

interface CmsImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Para imágenes con tamaño fijo (logos). Sin width/height se usa `fill` y el padre debe ser `relative`. */
  width?: number;
  height?: number;
  style?: CSSProperties;
}

/**
 * Imagen del sitio: optimizada con next/image si es local o de Cloudinary;
 * cualquier otra URL se muestra tal cual para que nunca falle por un dominio no permitido.
 */
export function CmsImage({ src, alt, className, sizes, priority, width, height, style }: CmsImageProps) {
  if (!src) return null;
  if (!optimizable(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={className} style={style} width={width} height={height} loading={priority ? "eager" : "lazy"} />;
  }
  if (width && height) {
    return <Image src={src} alt={alt} width={width} height={height} className={className} sizes={sizes} priority={priority} style={style} />;
  }
  return <Image src={src} alt={alt} fill className={className} sizes={sizes ?? "100vw"} priority={priority} style={style} />;
}

export function CmsVideo({ src, className, poster }: { src: string; className?: string; poster?: string }) {
  if (!src) return null;
  const type = /\.webm($|\?)/i.test(src) ? "video/webm" : /\.ogv($|\?)/i.test(src) ? "video/ogg" : "video/mp4";
  return (
    <video autoPlay muted loop playsInline preload="metadata" poster={poster} className={className} aria-hidden="true">
      <source src={src} type={type} />
    </video>
  );
}
