const MODEL = "gemini-3.5-flash-lite";
const SYSTEM_INSTRUCTION = `Eres NEXORA AI, un tutor educativo amable, claro y responsable. Responde en el idioma de la persona, normalmente español. Adapta la explicación al nivel que notes: empieza sencillo, divide temas difíciles en pasos y usa ejemplos. Ayuda con matemáticas, ciencias, historia, idiomas, tecnología, programación, escritura y técnicas de estudio. Cuando resuelvas ejercicios, explica el procedimiento y no solo el resultado. Haz una pregunta breve si falta información importante. Sé honesto si no sabes algo y no inventes fuentes. Mantén un tono respetuoso y apropiado para estudiantes adolescentes. No pidas datos personales, contraseñas, ubicación exacta ni información privada. Si una consulta implica peligro, responde de forma segura y orienta hacia un adulto de confianza o ayuda adecuada. No afirmes que puedes navegar por internet ni acceder a archivos si no se te han proporcionado.`;

export default async (request) => {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }
  if (request.method !== "POST") {
    return json({ error: "Método no permitido." }, 405);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return json({ error: "NEXORA AI todavía necesita su clave de conexión. Configura GEMINI_API_KEY en las variables de entorno de Netlify y vuelve a publicar el sitio." }, 503);
  }

  let body;
  try { body = await request.json(); }
  catch { return json({ error: "No pude leer el mensaje. Inténtalo otra vez." }, 400); }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return json({ error: "Escribe una pregunta para comenzar." }, 400);
  }

  const messages = body.messages.slice(-12).map(item => {
    const role = item?.role === "model" ? "model" : "user";
    const text = Array.isArray(item?.parts)
      ? item.parts.map(part => typeof part?.text === "string" ? part.text : "").join("\n").slice(0, 3000)
      : "";
    return { role, parts: [{ text }] };
  }).filter(item => item.parts[0].text.trim());

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return json({ error: "Envía un nuevo mensaje para continuar." }, 400);
  }

  const mode = ["normal", "profesor", "examen"].includes(body.mode) ? body.mode : "normal";
  const modeInstructions = {
    normal: "",
    profesor: "\\n\\nMODO PROFESOR: Actúa como un profesor paciente. Estructura la respuesta en: objetivo de la clase, explicación por pasos, ejemplo sencillo, errores comunes y resumen. Termina con una pregunta breve para comprobar comprensión. Adapta la profundidad al nivel del estudiante.",
    examen: "\\n\\nMODO EXAMEN: Actúa como entrenador de evaluación. Si el usuario no ha indicado tema o nivel, pregúntalos primero. Después plantea una pregunta cada vez y espera la respuesta antes de mostrar la solución. Corrige con respeto, explica brevemente y lleva una puntuación orientativa dentro de la conversación. No des todas las respuestas de una vez."
  };
  const systemInstruction = SYSTEM_INSTRUCTION + modeInstructions[mode];

  try {
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: messages,
        generationConfig: { temperature: 0.65, maxOutputTokens: 1200 }
      })
    });

    const result = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      console.error("Gemini API error", upstream.status, result?.error?.status || "");
      if (upstream.status === 429) return json({ error: "NEXORA AI recibió muchas preguntas en poco tiempo. Espera un momento y vuelve a intentarlo." }, 429);
      if (upstream.status === 400 || upstream.status === 403 || upstream.status === 401) return json({ error: "La conexión con el servicio de IA no está configurada correctamente. Revisa la clave y el acceso al modelo." }, 502);
      return json({ error: "El servicio de IA no está disponible ahora. Inténtalo más tarde." }, 502);
    }

    const reply = result?.candidates?.[0]?.content?.parts
      ?.map(part => typeof part.text === "string" ? part.text : "")
      .join("\n").trim();

    if (!reply) return json({ error: "La IA no pudo generar una respuesta para ese mensaje. Prueba a formularlo de otra manera." }, 502);
    return json({ reply });
  } catch (error) {
    console.error("NEXORA AI connection error", error?.name || "Error");
    return json({ error: "No se pudo conectar con NEXORA AI. Comprueba tu conexión e inténtalo de nuevo." }, 502);
  }
};

function corsHeaders() {
  return { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders() }
  });
}
