import { MetadataRoute } from 'next';
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://reservaiku.com';

  // 1. Páginas estáticas
const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/reserva`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/donation`, // ¡Muy importante para el SEO de la causa!
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9, // Prioridad alta para captar donantes
    },
        {
      url: `${baseUrl}/travel-guide`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/travel-guide/how-to-get-there`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
 {
      url: `${baseUrl}/travel-guide/what-to-pack`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
     {
      url: `${baseUrl}/travel-guide/best-time`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
     {
      url: `${baseUrl}/travel-guide/wildlife`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
     {
      url: `${baseUrl}/travel-guide/safety-health`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
     {
      url: `${baseUrl}/travel-guide/practical-info`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },


    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  // 2. Páginas dinámicas de Servicios (SEO Increíble)
  const services = await prisma.service.findMany({
    select: { slug: true, updatedAt: true }
  });

  const servicePages = services.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: service.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...servicePages];
}