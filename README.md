# AYNA — PWA

A minimalist, mobile-first private ride request web app. Installable on iPhone and Android from the browser.

## Features
- Distance fare estimate (base + mileage + estimated time, with minimum fare)
- Hourly booking estimate
- Pickup, destination, reservation date, start/end time, trip type, passenger count and notes
- Future-time validation and explicit pending-approval status
- Optional 10% discount against a customer-entered Uber surge fare
- Zelle, Venmo and Cash App payment links
- PWA manifest and service worker for Home Screen installation/offline app shell
- No personal phone number is displayed

## 1. Configure before publishing
Open `config.js` and update:
- `distance`: base fare, per-mile, per-minute and minimum fare
- `hourly`: hourly rate and minimum hours
- `bookingEmail`: email where requests should be sent
- `payments`: your verified Zelle, Venmo and Cash App details
- `bookingEndpoint` (recommended): Formspree endpoint for online form delivery

**Important:** The default fares are sample values, not a market quote or recommendation. Set your own permitted rates. Do not publish placeholder payment handles.

## 2. Receive booking notifications
Recommended: create a form at [Formspree](https://formspree.io/) using the email address where you want reservation alerts. Verify your email with Formspree, copy its endpoint and paste it into `bookingEndpoint` in `config.js`. Formspree then emails each submitted reservation to the configured inbox. Test it before sharing the app. The email includes the reservation date, start/end time, pickup, destination, passenger count, requested trip type, Uber fare entered (if any), and estimated AYNA quote.

If no endpoint is configured, the site uses the customer’s email app to send a prefilled request to `bookingEmail`; this is not a reliable owner notification unless the customer sends it. Configure Formspree for reliable email alerts. Browser push notifications are not included in this static starter; they require a push service/backend and user permission.
Fallback: leave `bookingEndpoint` blank and add a working `bookingEmail`; the customer's email app opens with the request prefilled.

## 3. Publish with GitHub Pages
1. Create a **Public** or **Private** GitHub repository named `ayna-private-rides-pwa` (choose Public only if you are comfortable making all source files visible).
2. Upload all files and folders from this project (keep the `assets` folder).
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site. Your URL will look like `https://YOUR-USERNAME.github.io/ayna-private-rides-pwa/`.

## 4. Add to Home Screen
- iPhone: open the published link in Safari → Share → Add to Home Screen.
- Android: open in Chrome → menu → Install app / Add to Home screen.

## Reservation and fare logic
Distance mode:
`max(minimumFare, baseFare + (perMile × miles) + (perMinute × estimatedMinutes))`

Hourly mode:
`hourlyRate × selectedHours`

The displayed amount is an estimate only. The customer must enter a future start and end time on the same calendar day. Overnight bookings are not supported in this starter. The driver must confirm availability, route, final quote, and any tolls/parking/waiting charges.

When the customer enters an Uber fare and checks the surge-price box, the app calculates the entered fare less 10%. The customer-entered Uber price is not independently verified, and AYNA is not affiliated with Uber. This offer should be used only for comparable trip types/routes and remains subject to driver approval. It does not automatically override a different quote unless the driver accepts it.

## Important production limitations
- This is a static frontend. Use Formspree (or a custom backend) to securely receive and manage booking requests. Do not put private API keys in `config.js`.
- Payment buttons link to your payment profiles; this app does not process, collect, or verify payments.
- Distance is manually entered by the rider in this starter version. It does not calculate a live route or verify mileage.
- Add a privacy policy and terms before public launch. Collect only the information you need and protect booking submissions. Do not store customer data in public GitHub files.
- Reservation requests are not confirmed until the driver explicitly approves them. Review all booking details before accepting.
- Keep customer contact details private; use a dedicated business email rather than publishing a personal phone number. Do not promise emergency response through the app. In emergencies, customers should call 911.
- Check applicable Chicago/Illinois commercial passenger transportation, licensing, insurance, and tax requirements before offering paid private rides. A booking website does not authorize a transportation service.

## Local preview
Use any static server (for example VS Code Live Server). Service workers generally require HTTPS or localhost.


## Extra stops and waiting charges
- Extra stop fee is deliberately **custom/configurable**: set `additionalStopFee` in `config.js` before enabling extra-stop requests. It is `null` by default so the app will not silently invent a stop price.
- Waiting is configured at **$5 per 10 minutes**, rounded up to the next 10-minute block.
- Customers enter each stop address and expected waiting time.
- The booking request includes the number of stops, stop addresses, waiting time and charges.
- Disclose and confirm the complete final quote with the customer before accepting the reservation.
