/* ============================================================
   WILD SOJA SITE CONTENT: edit this file to update the site.
   (Prices, packages, deposit and travel live in
    public/assets/js/booking-config.js, shared with the calculator.)
   ============================================================ */
window.SOJA = {
  instagram: "wildsoja",               // your handles, without the @
  tiktok: "wildsoja",
  youtube: "wildsoja",
  email: "bookings.soja@gmail.com",
  yearsExperience: 8,
  genres: ["Afrobeats", "Amapiano", "Hip-hop", "Dancehall", "R&B"],
  areas: "Hamilton · GTA · Niagara",

  /* Optional photo of you for the top of the homepage. Put the file in soja/img/
     and write its name here, e.g. "img/soja-hero.jpg". Leave "" for no photo. */
  heroPhoto: "",

  /* Wild Nation party site (events, tickets). */
  wildNationUrl: "https://wildnation.netlify.app",
  wildNationInstagram: "wld.ntn",

  /* Our events, shown in the "Wild Nation events" section. */
  events: [
    { name: "Wild Nation party nights", when: "Themed nights · Hamilton, Toronto & Niagara",
      text: "Our own parties: Euphoria, Entanglement, Child's Play and more. Themes, dress codes and a packed floor.",
      image: "img/events/wild-nation.webp", link: "events" },
    { name: "Deep End", when: "Summer pool party · dates coming soon",
      text: "Our summer pool party. Dates and tickets are announced on the Wild Nation site first.",
      image: "", link: "events#deep-end" },
  ],

  /* TESTIMONIALS: real reviews only, added by you. Leave the list empty until you have them.
     Copy this format for each one:
     { quote: "Exactly what they said, word for word.", name: "First name + last initial", event: "Wedding, Burlington" },
  */
  testimonials: [],

  /* Where happy clients can leave a review (e.g. your Google review link). "" = email instead. */
  reviewLink: "",
};
