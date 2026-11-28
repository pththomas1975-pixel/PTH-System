export default async (request, context) => {
  const auth = request.headers.get("authorization");
  const expectedPw = Deno.env.get("PTH_STAFF_PW") || "PTH2026";
  const expectedToken = "Basic " + btoa("pth:" + expectedPw);

  if (auth === expectedToken) {
    return await context.next();
  }

  return new Response("Geschuetzter PTH Mitarbeiterbereich", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="PTH Mitarbeiterbereich"'
    }
  });
};

export const config = {
  path: ["/formular.html", "/studio.js"]
};
