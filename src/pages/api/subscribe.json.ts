export const prerender = false;

import type { APIRoute } from "astro";

export const POST: APIRoute = async ({ request }) => {
  const jsonHeaders = { "Content-Type": "application/json" };

  try {
    const data = await request.json();
    const email = typeof data.email === "string" ? data.email.trim() : "";
    const website = typeof data.website === "string" ? data.website.trim() : "";
    const name = String(data.name ?? "")
      .replace(/[<>{}]/g, "")
      .trim()
      .slice(0, 40);

    if (website) {
      return new Response(JSON.stringify({ message: "¡Suscrito con éxito!" }), {
        status: 200,
        headers: jsonHeaders,
      });
    }

    if (!email) {
      return new Response(JSON.stringify({ message: "Email requerido." }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return new Response(JSON.stringify({ message: "Email no válido." }), {
        status: 400,
        headers: jsonHeaders,
      });
    }

    // Conexión segura con la API de Buttondown
    const response = await fetch(
      "https://api.buttondown.email/v1/subscribers",
      {
        method: "POST",
        headers: {
          Authorization: `Token ${import.meta.env.BUTTONDOWN_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email_address: email,
          ...(name ? { metadata: { first_name: name } } : {}),
        }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.log("Buttondown error:", response.status, errorData); // quitar tras comprobar
      let customMessage = "Error al registrar el correo.";

      // Si el usuario ya existe, Buttondown nos avisa
      if (JSON.stringify(errorData).toLowerCase().includes("already")) {
        customMessage = "Este correo ya está registrado.";
      }
      return new Response(JSON.stringify({ message: customMessage }), {
        status: response.status,
        headers: jsonHeaders,
      });
    }

    return new Response(JSON.stringify({ message: "¡Suscrito con éxito!" }), {
      status: 200,
      headers: jsonHeaders,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "Error interno del servidor." }),
      { status: 500, headers: jsonHeaders },
    );
  }
};
