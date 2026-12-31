// Copy and dates for the /secret-santa page.
//
// Registration is passwordless sign-up on the Procode Santa auth backend (a separate
// service): the form calls POST /signup (lib/santa/api.js), the user confirms via the
// emailed link, and the backend redirects to /auth/complete with a JWT.

export const SecretSanta = {
  year: 2026,
  badge: "AI & Tech Article Exchange",
  title: "ProCoDe Secret Santa",
  subtitle:
    "Register with your club email to get matched and share a favourite AI or software engineering article, post or blog.",
  // Shown in the footer strip and on the confirmation card.
  matchDate: "Dec 28",
  footer: "ProCoDe University Club · Secret Santa Tech Article Exchange",
};
