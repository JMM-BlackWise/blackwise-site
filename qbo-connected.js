// The API sends people here after Intuit's sign-in: ?status=connected|cancelled|expired|wrong_company|failed
const msgs = {
  cancelled: ["QuickBooks wasn't connected", "The connection was cancelled, so nothing was shared. You can close this window and try again from the app whenever you're ready."],
  wrong_company: ["That's a different QuickBooks company", "Signing back in only renews the company already linked to this workspace. Close this window and sign in with the QuickBooks login for that company, or ask the workspace owner to switch companies."],
  expired: ["That link expired", "For your security, connection links only work for 10 minutes. Close this window and tap Connect QuickBooks in the app again."],
  failed: ["QuickBooks wasn't connected", "Something went wrong on the way back. Close this window and try again from the app."]
};
const params = new URLSearchParams(location.search);
const status = params.get("status");
// Other sign-ins land here too (?app=hubspot|intacct|stripe|square|gusto|finch): name that app, never QuickBooks.
const other = { hubspot: "HubSpot", intacct: "Sage Intacct", stripe: "Stripe", square: "Square", gusto: "Gusto", finch: "Payroll" }[params.get("app")];
if (other) {
  document.title = other + " Connection · BlackWise";
  msgs.connected = [other + " is connected", "Your " + (other === "Payroll" ? "payroll" : other) + " account is now connected to BlackWise. Go back to BlackWise to see it."];
  msgs.cancelled[0] = other + " wasn't connected";
  msgs.failed[0] = other + " wasn't connected";
  msgs.expired[1] = "For your security, connection links only work for 10 minutes. Close this window and tap Connect " + (other === "Payroll" ? "payroll" : other) + " in the app again.";
  delete msgs.wrong_company;
}
// A result this page doesn't know never reads as connected.
const known = !status || status === "connected" || Object.hasOwn(msgs, status);
const m = msgs[known ? status || "connected" : "failed"];
if (m) { document.getElementById("title").textContent = m[0]; document.getElementById("body").textContent = m[1]; }
// On a phone this page opens inside the app's sign-in window: send the button back into the app, which
// closes the window. On a computer there's no app to open, so it stays the home page.
// On a computer, the web app (app.blackwiseai.com) opened this in its own window: the button closes it and
// the app picks up from there. If the browser blocked that window, the app's tab came here itself: go back to it.
const back = document.getElementById("back");
if (window.opener) {
  back.textContent = "Close this window";
  back.addEventListener("click", e => { e.preventDefault(); window.close(); });
} else if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
  back.href = "blackwise://qbo-done" + (status ? "?status=" + encodeURIComponent(status) : "");
} else {
  back.href = "https://app.blackwiseai.com/connections";
}
