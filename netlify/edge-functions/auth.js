export default async (request, context) => {
  const auth = request.headers.get("authorization");
  const expectedPw = Deno.env.get("PTH_STAFF_PW") || "PTH2026";
  const expectedToken = "Basic " + btoa("pth:" + expectedPw);

  if (auth === expectedToken) {
    const response = await context.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  return new Response("🔒 Geschützter PTH Mitarbeiterbereich – Zugriff verweigert", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="PTH Mitarbeiterbereich", charset="UTF-8"',
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
};

export const config = {
  path: ["/formular.html", "/studio.js", "/downloads/*"]
};
