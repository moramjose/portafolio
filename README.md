# Portafolio de José Mora

Portafolio bilingüe (ES/EN) con asistente de IA: <https://portafolio-taupe-pi-29.vercel.app>

React 19, Vite, Tailwind CSS 4 y una función serverless de Vercel con Gemini (`api/chat.js`).

```bash
npm install
npm run dev
```

Los textos están en `src/i18n/es.js` y `src/i18n/en.js`; el asistente lee los de `es.js`. El chat necesita `GEMINI_API_KEY` y se prueba con `vercel dev`.
