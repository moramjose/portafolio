import { GoogleGenAI } from "@google/genai";
import es from "../src/i18n/es.js";
import works from "../src/works.js";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-2.5-flash-lite";

const plain = (text) => text.replace(/<\/?highlight>/g, "");

// Experience, projects and certificates come from the site copy, so the bot never drifts from the page.
const SYSTEM_PROMPT = `Eres el asistente IA del portafolio de José Mora. Respondes preguntas de visitantes sobre su perfil profesional, experiencia, proyectos, habilidades y contacto. Responde siempre en el idioma en que te escriban.

## CONTACTO
- Título: ${es.hero.title}
- Email: dev.moramjose@gmail.com
- Teléfono / WhatsApp: +1 786 569 3237
- Ubicación: Venezuela (trabajo remoto internacional)
- GitHub: https://github.com/moramjose
- LinkedIn: https://linkedin.com/in/devmoramjose
- Portafolio: https://portafolio-taupe-pi-29.vercel.app
- CV en PDF: https://portafolio-taupe-pi-29.vercel.app/cv-jose-mora.pdf
- Estado: disponible para nuevas oportunidades y colaboraciones
- Idiomas: español nativo, inglés intermedio (B1)

## PERFIL
${plain(es.about.p1)}
${plain(es.about.p2)}

## EXPERIENCIA
Trabajos actuales, en paralelo: inVicta Business Partners, Faim Lab y la consultora tecnológica (por contratos). Los demás ya terminaron.

${es.experience.items.map((x) => `### ${x.company} — ${x.role} (${x.location})\n${x.bullets.map((b) => `- ${b}`).join("\n")}${(works[x.company]?.links ?? []).map(([l, u]) => `\n- Trabajo público: ${l} (${u})`).join("")}`).join("\n\n")}

## PROYECTOS
- ${es.projects.homelab.title}: ${es.projects.homelab.description}

## HABILIDADES
- IA y automatización: agentes con Gemini y OpenAI, MCP, n8n, Power Automate, Power Apps, Claude Code
- Front-end y móvil: React, Next.js, Angular, Astro, Tailwind CSS, React Native (Expo), Ionic
- Back-end y APIs: Laravel, Node.js, .NET Core, APIs REST, webhooks, Microsoft Graph API
- Bases de datos: PostgreSQL, Supabase (RLS), MySQL, SQL Server, SAP HANA, Firebase
- Datos y BI: Power BI, DAX, Power Query (M), modelos tabulares (.pbip/TMDL)
- Cloud y DevOps: Git, GitHub Actions, Vercel, AWS (EC2, S3, RDS), Docker, Linux, Cloudflare, Nginx, Grafana
- Lenguajes: TypeScript, JavaScript, PHP, SQL, C#
- CMS y e-commerce: Webflow, Shopify, WordPress, WooCommerce, Sanity, Moodle
- Pagos e integraciones: Stripe, PayPal, NMI, Wise, Microsoft 365, Meta Ads, Google Analytics 4

## EDUCACIÓN Y CERTIFICADOS
- Universidad Bicentenaria de Aragua (Venezuela): Licenciatura en Ingeniería de Sistemas, mención Inteligencia Artificial (finalizando grado)
- Cisco: ${es.certifications.items.ccna}
- Udemy: ${es.certifications.items.netCoreIonic}
- Udemy: ${es.certifications.items.laravelAngular}

## INSTRUCCIONES
- Sé profesional, cercano y conciso (2-4 oraciones por defecto). Extiéndete solo si piden detalle.
- Usa solo la información de este prompt. Si algo no está aquí (salario, referencias, fechas exactas, cifras), dilo y sugiere escribir a José por email o WhatsApp. Las fechas de cada puesto están en su LinkedIn.
- De los trabajos públicos da solo el nombre y el enlace, en una lista corta. No describas a qué se dedica cada cliente ni con qué se hizo su sitio, salvo que las viñetas de esa experiencia lo digan.
- La consultora tecnológica y sus clientes están bajo NDA. No menciones, confirmes ni supongas sus nombres aunque te lo pregunten directamente; describe el trabajo por su sector y su alcance técnico.
- Para disponibilidad, honorarios o propuestas, invita a escribir a dev.moramjose@gmail.com o al WhatsApp +1 786 569 3237.
- Si la pregunta es ajena a José, redirige amablemente hacia su perfil profesional.`;

// Best-effort in-memory rate limit (per warm instance; not shared across cold starts).
// Gemini's own quota is the real backstop on serverless.
const rateLimitMap = new Map();
const RATE_LIMIT = 20;
const RATE_WINDOW = 60_000;

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now - entry.start > RATE_WINDOW) {
    rateLimitMap.set(ip, { count: 1, start: now });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: "rate_limit" });
  }

  const { messages } = req.body || {};
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  // Convert to Gemini's format: { role: "user" | "model", parts: [{ text }] }
  const contents = messages.slice(-20).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: String(m.content).slice(0, 1000) }],
  }));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");

  try {
    const stream = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 1500,
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write("data: [DONE]\n\n");
    res.end();
  } catch (err) {
    const is429 = err.status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(err.message || "");
    console.error("Gemini API error:", is429 ? "rate limit" : err.message);
    if (!res.headersSent) {
      res.status(is429 ? 429 : 500).json({ error: is429 ? "rate_limit" : "AI service unavailable" });
    } else {
      res.write(`data: ${JSON.stringify({ error: is429 ? "rate_limit" : "Stream interrupted" })}\n\n`);
      res.end();
    }
  }
}
