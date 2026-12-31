Cypress.Commands.add("backendRequest", request => {
  const backendUrl = Cypress.env("backendUrl");
  if (typeof backendUrl !== "string" || !backendUrl) {
    throw new Error("Set backendUrl in Cypress configuration before making backend requests");
  }

  const path = request.url.replace(/^\/+/, "");
  const baseUrl = backendUrl.replace(/\/+$/, "");
  return cy.request({ ...request, url: `${baseUrl}/${path}` });
});
