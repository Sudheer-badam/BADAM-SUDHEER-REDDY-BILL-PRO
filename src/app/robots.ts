import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://badamsudheerreddy-billpro.vercel.app/sitemap.xml',
  };
}
