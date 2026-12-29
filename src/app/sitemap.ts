import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://badamsudheerreddy-billpro.vercel.app';
  const lastModified = new Date();

  return [
    { url: `${baseUrl}/`, lastModified, changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/login`, lastModified, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/dashboard`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/billing`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/products`, lastModified, changeFrequency: 'daily', priority: 0.8 },
    { url: `${baseUrl}/customers`, lastModified, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/shops`, lastModified, changeFrequency: 'daily', priority: 0.7 },
    { url: `${baseUrl}/terms`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
  ];
}
