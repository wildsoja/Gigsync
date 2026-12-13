// Wild Soja booking terms, in plain language. One source for:
//   - the public Booking Terms page on the Wild Soja site (built by scripts/build-soja.js)
//   - the terms shown with each invoice (lib/contract.js), with that booking's numbers filled in
// No signature: sending the deposit means the client agrees to these terms.
const CFG = require("../public/assets/js/booking-config.js");
const K = CFG.contract;

const money = (n) => "$" + Number(n || 0).toLocaleString("en-CA", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** f = a booking's final numbers ({ deposit, grandTotal, balance, rate, hours }), or nothing for the general version. */
function terms(f) {
  const pct = `${CFG.depositPercent}%`;
  const dep = f ? `${pct} deposit (${money(f.deposit)})` : `${pct} deposit`;
  const rate = f && f.rate ? money(f.rate) : money(CFG.hourlyRate);
  return [
    ["Booking & deposit",
      `Your date is booked once we receive the ${dep} by Interac e-Transfer to ${CFG.bookingEmail}. Until then, the date isn't held and someone else can book it. There's nothing to sign: sending the deposit means you've read and agree to these terms.`],
    ["Paying the balance",
      `${f ? `The total is ${money(f.grandTotal)}, so the balance is ${money(f.balance)}. ` : ""}The balance is due ${K.balanceDue}, by e-Transfer to ${CFG.bookingEmail} or in cash. We start once the balance is paid.`],
    ["If you cancel",
      `Let us know by email as soon as you can. The deposit isn't refunded, because we turn down other bookings to hold your date. You won't owe the balance.`],
    ["Changing the date",
      `Ask by email at least ${K.rescheduleNoticeDays} days before the event. If we're free on the new date, your deposit moves to it once, as long as the new date is within ${K.rescheduleWithinMonths} months. Prices for the new date may change. Changes to hours, start time or location may change the price too.`],
    ["If we cancel",
      `If we ever have to cancel, you get everything back, including the deposit, and we'll do our best to recommend another DJ.`],
    ["Travel",
      `Events in Hamilton have no travel charge. Outside Hamilton, travel is included in your quote, based on distance.`],
    ["Extra time on the night",
      `Want to keep going? If we're able to stay, extra time is ${rate} per hour (in 30-minute blocks), paid that night.`],
    ["What the venue needs to provide",
      `We arrive about ${K.arriveMinutesBefore} minutes before start time to set up. Please make sure there's a standard power outlet close to the DJ spot, a table or flat space about 6 ft wide, and safe access for loading in. For outdoor events we need a covered spot out of rain and direct sun. You're responsible for the venue's permission, noise rules and curfew.`],
    ["Music",
      `We'll plan the music with you and follow your must-play and do-not-play lists. Want it clean? Ask for the clean-music option and we'll play radio edits only. We take requests on the night when they fit the vibe.`],
    ["Equipment & safety",
      `We bring our own speakers and mics. You're responsible for any damage to our equipment caused by guests. We may pause or stop if things become unsafe (for example rain on equipment, fights, or harassment), after first trying to sort it out with you.`],
    ...(f && Number(f.hours) >= K.mealHours ? [["Meals & breaks", `For events of ${K.mealHours} hours or more, please provide a meal or a short break for the DJ.`]] : []),
    ["Photos & video",
      `We may take photos or short clips of the setup and event for our social media. Just tell us if you'd rather we didn't.`],
    ["Things outside anyone's control",
      `If something serious outside anyone's control stops the event (severe weather, government orders, serious illness, accidents or power failures), we'll first try to move your booking to a new date. If that isn't possible, everything except the deposit is refunded.`],
    ["The fine print",
      `Our total responsibility is limited to the amount you've paid. These terms, together with your quote or invoice, are the full agreement between you and ${K.businessName}, under Ontario law.`],
  ];
}

module.exports = { terms, money };
