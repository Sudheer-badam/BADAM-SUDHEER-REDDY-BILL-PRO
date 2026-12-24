import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://badamsudheerreddy-billpro.vercel.app';
  const lastModified = new Date();

  return [
    { url: `${baseUrl}/`, lastModified, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/login`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/dashboard`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/billing`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/products`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/customers`, lastModified, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/shops`, lastModified, changeFrequency: 'weekly', priority: 0.7 },
  ];
}
