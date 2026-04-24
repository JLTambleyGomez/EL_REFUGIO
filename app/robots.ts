import { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = siteUrl

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",              // No indexar endpoints de la base de datos
          "/booking/success",   // No indexar la confirmación (privacidad del cliente)
          "/thanks-you",
          "/admin",             // Si llegas a tener panel de control
          "/*?bold-",           // Evita que indexe URLs con parámetros de pago de Bold
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}