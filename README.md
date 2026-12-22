# BlackWise website

Static marketing site for blackwiseai.com. The home page is `index.html` with its script in `home.js`; Vercel serves the files as-is (no build step).

Scripts run only from our own files (Content-Security-Policy in `vercel.json`). Put new script in a `.js` file, never in the page, and add any new server it calls to `connect-src`. The Supabase login library is in `vendor/`.

Contact: info@blackwiseai.com
