
const { defineConfig } = require("cypress");
require("dotenv").config();

const frontendUrl = process.env.CYPRESS_BASE_URL || "http://localhost:3000";
const backendUrl = process.env.CYPRESS_BACKEND_URL || "http://localhost:5000";

module.exports = defineConfig({
  e2e: {
    baseUrl: frontendUrl,
    setupNodeEvents(on, config) {
      config.env = config.env || {};
      config.env.frontendUrl = frontendUrl;
      config.env.backendUrl = backendUrl;

      return config;
    },
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,
    viewportWidth: 1280,
    viewportHeight: 800,
    chromeWebSecurity: false,
  },
});
