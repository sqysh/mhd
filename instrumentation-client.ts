import { initBotId } from "botid/client/core";

// Vercel BotID: attaches an invisible challenge to the requests listed here.
// The quote form's server action POSTs to the page it's on (/contact), and
// submitContactForm checks the verdict with checkBotId().
initBotId({
  protect: [{ path: "/contact", method: "POST" }],
});
