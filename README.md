# CAB / — Move beautifully.

CAB / is a premium ride-comparison experience focused on clear route intelligence, transparent indicative estimates and frictionless hand-off to ride providers.

## Product experience

- Pickup and destination search with OpenStreetMap geocoding.
- Current-location pickup using browser geolocation (permission-based).
- Road distance and drive-time calculation using OSRM.
- Side-by-side indicative fare estimates for common ride categories.
- Direct hand-off to provider booking pages/apps.
- Recent journeys stored locally in the current browser.
- Responsive Liquid Glass interface, reduced-motion support, light/dark themes and optional UI sound.

## Important pricing and provider note

The app currently calculates **indicative estimates** from route distance. It does not claim to retrieve live Uber, Ola or Rapido quotes, driver availability or book rides through private provider APIs. Those capabilities require approved commercial API credentials and agreements. The provider hand-off opens the relevant provider booking experience, where the final fare and availability are confirmed.

## Stack

- Next.js 14 / React 18 / TypeScript
- Custom CSS with responsive glass surfaces and motion
- OpenStreetMap Nominatim for geocoding
- OSRM public routing service for route distance and duration

## Deploy on Vercel

The Vercel project should use `frontend` as its Root Directory. No server-side secrets are required for the current frontend experience.

1. Import `realarpan/cab-aggregator-pro` into Vercel.
2. Set Root Directory to `frontend`.
3. Framework preset: Next.js.
4. Build command: `npm run build`.
5. Deploy.

## Future provider integrations

Add provider adapters only after obtaining official access. Keep each adapter server-side, validate provider responses, enforce timeouts and rate limits, and clearly distinguish provider quotes from fallback estimates. Never put provider secrets in `NEXT_PUBLIC_*` variables.

## Data and privacy

Recent journey labels are stored in browser local storage. Location access is requested only when the user taps the current-location control. Search text is sent to the public Nominatim geocoding endpoint and route coordinates are sent to OSRM to calculate routes.

---

Made with care by [Arpan](https://arpan.indevs.in/).
