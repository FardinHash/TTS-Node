import { Html, Head, Main, NextScript } from 'next/document'
import { Analytics } from '@vercel/analytics/react';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Page Title */}
        <title>TTS Engine</title>
        
        {/* Favicon */}
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png" />
        
        {/* Meta Tags for SEO */}
        <meta name="description" content="TTS Engine - A Text-to-Speech tool." />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="TTS Engine" />
        <meta property="og:description" content="TTS Engine - A Text-to-Speech tool." />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:title" content="TTS Engine" />
        <meta property="twitter:description" content="TTS Engine - A Text-to-Speech tool." />

        {/* Add additional meta tags as needed */}
      </Head>
      <body>
        <Main />
        <NextScript />
        <Analytics />

      </body>
    </Html>
  )
}
