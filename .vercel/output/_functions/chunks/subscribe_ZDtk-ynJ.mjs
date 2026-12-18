const prerender = false;
const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const email = data.email;
    if (!email) {
      return new Response(JSON.stringify({ message: "Email requerido." }), {
        status: 400
      });
    }
    const response = await fetch(
      "https://api.buttondown.email/v1/subscribers",
      {
        method: "POST",
        headers: {
          Authorization: `Token ${"a1884e42-b753-4b51-9615-be49d5e079af"}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email_address: email })
      }
    );
    if (!response.ok) {
      const errorData = await response.json();
      let customMessage = "Error al registrar el correo.";
      if (JSON.stringify(errorData).includes("already subscribed")) {
        customMessage = "Este correo ya está registrado.";
      }
      return new Response(JSON.stringify({ message: customMessage }), {
        status: response.status
      });
    }
    return new Response(JSON.stringify({ message: "¡Suscrito con éxito!" }), {
      status: 200
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ message: "Error interno del servidor." }),
      { status: 500 }
    );
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  POST,
  prerender
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
