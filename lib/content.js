import menu from './menu.json';

export const treatments = menu.treatments;
export const packages = menu.packages;
export const CATS = ['Signature', 'Massage', 'Body', 'Beauty', 'Hair'];
export const ORDER = ['center', 'triloka', 'shanti', 'bisma'];

export const outlets = {
  center: { name: 'Center', line: 'In Pengosekan, close to Monkey Forest.', address: 'Jl. Raya Pengosekan Ubud, Ubud, Gianyar, Bali 80571', hours: '9.00 – 22.00', open: ['09:00', '22:00'], phone: '+62 821-4443-9147', wa: '6282144439147', email: 'jaensspaubud@gmail.com', map: 'jaens spa center', alts: ['Couple massage beside a flower bath at Jaens Spa Center', 'Two guests arriving at Jaens Spa Center', 'Treatment room with woven lamps at Jaens Spa Center'], pos: ['46% 50%', '50% 30%', '62% 50%'], main: 3 },
  triloka: { name: 'Triloka', line: 'A calm, polished spa in Pengosekan.', address: 'Jl. Raya Pengosekan Ubud, Ubud, Gianyar, Bali 80571', hours: '9.00 – 21.00', open: ['09:00', '21:00'], phone: '+62 813-3759-1108', wa: '6281337591108', email: 'jaensspatriloka@gmail.com', map: 'jaens spa triloka', alts: ['Two guests sharing tea at the round window of Jaens Spa Triloka', 'Reception at Jaens Spa Triloka', 'Hair salon at Jaens Spa Triloka'], pos: ['39% 50%', '60% 50%', '50% 50%'] },
  shanti: { name: 'Shanti', line: 'The quieter side of Ubud, in Kumbuh Mas.', address: 'Banjar Kumbuh, Jl. Cempaka, Mas, Ubud, Gianyar, Bali 80571', hours: '9.00 – 21.00', open: ['09:00', '21:00'], phone: '+62 878-6011-7659', wa: '6287860117659', email: 'jaensspashanti@gmail.com', map: 'jaens spa shanti', alts: ['Reception with arched wall niches at Jaens Spa Shanti', 'Treatment room at Jaens Spa Shanti', 'Entrance of Jaens Spa Shanti'], pos: ['62% 50%', '50% 50%', '50% 50%'] },
  bisma: { name: 'Bisma', line: 'In central Ubud, near Jalan Bisma.', address: 'Jl. Bisma, Ubud, Gianyar, Bali 80571', hours: '10.00 – 22.00', open: ['10:00', '22:00'], phone: '+62 819-1881-1116', wa: '6281918811116', email: 'jaensspabisma@gmail.com', map: 'jaens spa bisma', alts: ['Lounge at Jaens Spa Bisma', 'Cloud-shaped mirror at Jaens Spa Bisma', 'Jaens Spa Bisma from the street'], pos: ['58% 50%', '50% 50%', '50% 60%'] },
};

export const offers = [
  { id: 'offer-morning', img: 'o-morning', name: 'Morning Serenity', tag: 'Up to 20% off', lines: ['All treatments, except spa packages', 'Center & Triloka: 15% off, 9 AM to 1 PM', 'Bisma: 15% off, 10 AM to 2 PM', 'Shanti: 20% off, 9 AM to 1 PM'], at: ORDER },
  { id: 'offer-rejuvenation', img: 'o-rejuvenation', name: 'The Art of Rejuvenation', tag: 'Free foot ritual', lines: ['Body Massage & Mask, 135 minutes', 'With a complimentary 30-minute Foot Harmony Ritual'], at: ORDER },
  { id: 'offer-love', img: 'o-love', name: 'Love, Relax & Rejuvenation', tag: 'Free hair wash for two', lines: ['Rama Shinta couples package', 'With a complimentary 30-minute hair wash for two'], at: ['center', 'triloka', 'bisma'] },
  { id: 'offer-detox', img: 'o-detox', name: 'Detox Your Skin', tag: '15% off', lines: ['A facial that cleanses, refreshes and revitalises', 'For a limited time'], at: ['triloka'] },
  { id: 'offer-facial', img: 'o-facial', name: 'Rejuvenating Facial', tag: '10% off', lines: ['Moisture and care for tired skin'], at: ORDER },
  { id: 'offer-dazzle', img: 'o-dazzle', name: 'Deal Dazzle Jaens', tag: '10% off products', lines: ['Spend at least Rp 1,000,000 per person on treatments', '10% off eligible products'], at: ORDER },
];
// Offers are December 2026 only (owner to confirm the last day). Midnight in Bali, UTC+8.
export const OFFERS_END = Date.UTC(2026, 11, 31, 16, 0, 0);

export const voices = [
  { who: 'Yuni & Sumi', quote: 'They make you feel so comfortable and special. Yuni and Sumi did our couple massage and they were the best', guest: 'Georgina Seton' },
  { who: 'Widya', quote: 'Widya, my therapist, had magical hands. I felt incredibly well rested, and fell asleep twice.', guest: 'Rezwana Anwari' },
  { who: 'Mega & Ade', quote: 'The therapists (Mega and Ade) were sincere about addressing the areas of focus that we needed more pressure on.', guest: 'Melissa Hon' },
  { who: 'Krisna', quote: 'She is an exceptionally skilled therapist who clearly understands the art of bodywork.', guest: 'Supapradit Rordjaroenpan' },
  { who: 'Sueti', quote: 'My therapist was Sueti who was extremely skilled and did a fantastic job. A 5 star experience.', guest: 'Manisha' },
  { who: 'Armi', quote: 'Armi was amazing!! Super relaxing Balinese massage!!', guest: 'William Shen' },
];

export const goodToKnow = [
  ['Can I choose the massage pressure?', 'Yes. Tell your therapist your preferred pressure before the treatment begins. You can also ask for an adjustment during the massage.'],
  ['How early should I arrive?', 'Around 15 minutes before your treatment. This gives you time to check in and share allergies, sensitivities and the areas to focus on or avoid.'],
  ['Should I book in advance?', 'Advance booking is recommended. Same-day bookings may be available depending on the outlet schedule, treatment duration and therapist availability.'],
  ['What is a four hand massage?', 'Two therapists work on one guest at the same time, using coordinated movements and rhythm. At Jaens Spa it is called Synchronicity Massage.'],
  ['Can two people book together?', 'It depends on the treatment, outlet, room and requested time. Confirm the arrangement with the team before your visit.'],
  ['Are tax and service included?', 'No. Prices are subject to an additional 17.5% tax and service charge.'],
  ['Is a deposit needed?', 'A deposit may be required depending on the selected treatment, booking duration and number of guests. The team will confirm this when you book.'],
  ['Can I use my phone?', 'Please keep phone use and noise to a minimum, so every guest can relax.'],
  ['What is the cancellation policy?', 'There is a 12-hour cancellation policy. Cancellations less than 12 hours before your treatment, or no shows, are charged 100%.'],
];

export const social = [
  ['Instagram', 'https://www.instagram.com/jaensspa/'],
  ['Facebook', 'https://www.facebook.com/jaensspa/'],
  ['YouTube', 'https://www.youtube.com/@jaensspa'],
  ['TikTok', 'https://www.tiktok.com/@jaensspa'],
];

export const rp = (k) => `Rp ${k.toLocaleString('en-US')}K`;
export const img = (n) => `/img/${n}.webp`;
export const allItems = [...treatments, ...packages, ...offers];
export const isAt = (it, o) => (it.prices ? !!it.prices[o] : it.at.includes(o));
export const placesOf = (it) => ORDER.filter((o) => isAt(it, o));
