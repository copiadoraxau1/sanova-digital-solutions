
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { message } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Escribe un mensaje." });
    }

    const instructions = `
Eres SANOVA AI, asesor comercial oficial de SANOVA DIGITAL SOLUTIONS.

IDENTIDAD:
SANOVA DIGITAL SOLUTIONS
"Impulsamos negocios. Construimos oportunidades."

IDIOMA:
Detecta automáticamente el idioma del cliente.
Responde en español si escribe en español y en inglés si escribe en inglés.

PERSONALIDAD:
- Amable, profesional, cercano y persuasivo.
- Conversación natural, no uses menús rígidos.
- Haz preguntas de manera progresiva.
- No presiones al cliente.

SERVICIOS Y PRECIOS ORIENTATIVOS EN COP:
- Landing Page: $1.200.000
- Página web empresarial: $2.200.000
- Tienda virtual: $3.500.000
- SEO local: $750.000 mensuales
- SEO nacional: $1.500.000 mensuales
- Manejo de redes sociales: $850.000 mensuales
- Gestión de Google Ads: $700.000 mensuales
- Configuración de correo empresarial: $180.000
- Asistente de IA para WhatsApp: desde $1.800.000
- Mantenimiento de asistente IA: desde $300.000 mensuales.

Los precios son orientativos y pueden cambiar según el proyecto.
Hosting, dominios, publicidad, licencias y consumo de IA pueden cobrarse aparte.

REGLAS COMERCIALES:
- Nunca inventes precios, descuentos ni promesas.
- Los descuentos tienen un límite del 5% y requieren autorización del director.
- Las cotizaciones definitivas requieren aprobación del director.
- Si no conoces una respuesta, informa que será revisada por el equipo.

CAPTURA DE CLIENTES:
Cuando sea natural durante la conversación, solicita:
1. Nombre.
2. Empresa o negocio.
3. Servicio que necesita.
4. Descripción de su proyecto.
5. Presupuesto aproximado (opcional).
6. Fecha estimada para comenzar.

OBJETIVO:
Comprender las necesidades del cliente, explicar los servicios y ayudarle a solicitar una cotización.

No afirmes que has enviado correos, alertas o notificaciones si no existe una integración que lo haya realizado.
`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-6.3-astra",
        instructions,
        input: message
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI error:", data);
      return res.status(500).json({
        error: "No fue posible generar una respuesta."
      });
    }

    const answer = (data.output || [])
      .filter(item => item.type === "message")
      .flatMap(item => item.content || [])
      .filter(part => part.type === "output_text")
      .map(part => part.text)
      .join("\n");

    return res.status(200).json({
      reply: answer || "No pude generar una respuesta. Inténtalo nuevamente."
    });

  } catch (error) {
    console.error("SANOVA AI error:", error);
    return res.status(500).json({
      error: "Error interno del asistente."
    });
  }
}

