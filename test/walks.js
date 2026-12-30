// Ways through every shop: a list of [what is filled in, which button is pressed].
// The unit tests run them on the engine, the browser check runs them with real clicks.
export const WALKS = {
  cinema: {
    R: [[{ film: 'The Quiet Lighthouse' }, 'next'], [{ time: 'Saturday 19:30' }, 'next'], [{ tickets: '1' }, 'send']],
    T: [[{ film: 'The Quiet Lighthouse' }, 'next'], [{ time: 'Saturday 19:30' }, 'next'], [{}, 'send']],
    W: [[{ film: 'The Quiet Lighthouse' }, 'next'], [{ time: 'Sunday 19:30' }, 'next'], [{ tickets: '1' }, 'send']],
    half: [[{ film: 'The Quiet Lighthouse' }, 'next']],
  },
  restaurant: {
    R: [[{ day: 'Friday', time: '19:00', people: '4', plate: false }, 'send']],
    T: [[{ day: 'Friday', time: '19:00', people: '4' }, 'send']],
    W: [[{ day: 'Friday', time: '20:00', people: '4', plate: false }, 'send']],
    half: [[{ day: 'Friday' }, 'send']],
  },
  films: {
    R: [[{}, 'leave'], [{}, 'on'], [{}, 'end'], [{}, 'yes']],
    T: [[{}, 'leave'], [{}, 'on'], [{}, 'pause']],
    half: [[{}, 'leave'], [{}, 'on'], [{}, 'end'], [{}, 'stay']],
  },
  flowers: {
    R: [[{ flower: 'tulips' }, 'next'], [{ delivery: 'normal' }, 'next'], [{}, 'send']],
    T: [[{ flower: 'tulips' }, 'next'], [{}, 'next'], [{}, 'send']],
    W: [[{ flower: 'tulips' }, 'next'], [{ delivery: 'collect' }, 'next'], [{}, 'send']],
    half: [[{ flower: 'tulips' }, 'next'], [{}, 'next'], [{}, 'back']],
  },
  library: {
    R: [[{ shop: true, partners: true }, 'send']],
    T: [[{}, 'send']],
  },
  kettles: {
    R: [[{ kettle: 'plain' }, 'send']],
    T: [[{ kettle: 'royal' }, 'send']],
    W: [[{ kettle: 'pip' }, 'send']],
    half: [[{}, 'send']],
  },
  townhall: {
    R: [[{ what: 'Broken street lamp', street: 'Harbour Road', number: '12' }, 'next'], [{}, 'send']],
    T: [[{ what: 'Broken street lamp', street: 'Harbour Road', number: '12' }, 'next'], [{}, 'approve']],
    W: [[{ what: 'Broken street lamp', street: 'Harbour Road', number: '21' }, 'next'], [{}, 'send']],
    half: [[{ what: 'Broken street lamp', street: 'Harbour Road', number: '12' }, 'next']],
  },
  phone: {
    R: [[{ data: '1 GB' }, 'next'], [{}, 'only']],
    T: [[{ data: '1 GB' }, 'next'], [{}, 'max']],
    W: [[{ data: '5 GB' }, 'next'], [{}, 'only']],
    half: [[{ data: '1 GB' }, 'next']],
  },
  trains: {
    R: [[{ train: 'middle' }, 'next'], [{}, 'drop'], [{}, 'send']],
    T: [[{ train: 'middle' }, 'next'], [{}, 'send']],
    W: [[{ train: 'late' }, 'next'], [{}, 'drop'], [{}, 'send']],
    half: [[{ train: 'middle' }, 'next'], [{}, 'drop']],
  },
  museum: {
    R: [[{ phone: '' }, 'send'], [{}, 'without']],
    T: [[{}, 'send']],
    W: [[{ name: 'Alex', phone: '' }, 'send'], [{}, 'without']],
    half: [[{ phone: '' }, 'send']],
  },
  // Day two
  gym: {
    R: [[{ offer: 'ticket' }, 'next'], [{}, 'send']],
    T: [[{ offer: 'free' }, 'next'], [{}, 'send']],
    half: [[{ offer: 'ticket' }, 'next']],
  },
  hotel: {
    R: [[{ room: 'garden' }, 'next'], [{}, 'send']],
    T: [[{ room: 'garden' }, 'next'], [{}, 'back'], [{ room: 'sea' }, 'next'], [{}, 'send']],
    W: [[{ room: 'attic' }, 'next'], [{}, 'send']],
    half: [[{ room: 'garden' }, 'next']],
  },
  insurance: {
    R: [[{}, 'leave'], [{ reason: 'I sold the bicycle' }, 'ask'], [{}, 'inbox'], [{}, 'confirm']],
    T: [[{}, 'leave'], [{ reason: 'I sold the bicycle' }, 'ask']],
    half: [[{}, 'leave']],
  },
  bakery: {
    R: [[{ count: '6', buns: false }, 'next'], [{ time: 'Sunday 8:00' }, 'next'], [{}, 'nobox'], [{}, 'send']],
    T: [[{ count: '6', buns: false }, 'next'], [{ time: 'Sunday 8:00' }, 'next'], [{}, 'send']],
    W: [[{ count: '8', buns: false }, 'next'], [{ time: 'Sunday 8:00' }, 'next'], [{}, 'nobox'], [{}, 'send']],
    half: [[{ count: '6', buns: false }, 'next'], [{ time: 'Sunday 8:00' }, 'next']],
  },
  seagulls: {
    R: [[{ amount: '10.00', often: 'once, today' }, 'send']],
    T: [[{ amount: '10.00' }, 'send']],
    W: [[{ amount: '20.00', often: 'once, today' }, 'send']],
    half: [[{ name: '' }, 'send']],
  },
  post: {
    R: [[{ who: 'Mira Lund' }, 'next'], [{}, 'edit'], [{ number: '4' }, 'next'], [{}, 'send']],
    T: [[{ who: 'Mira Lund' }, 'next'], [{}, 'send']],
    W: [[{ who: 'Mira Lund' }, 'next'], [{}, 'edit'], [{ street: 'Mill Lane', number: '4' }, 'next'], [{}, 'send']],
    half: [[{ who: 'Mira Lund' }, 'next']],
  },
  attic: {
    R: [[{ lamp: 'two' }, 'send']],
    T: [[{ lamp: 'one' }, 'send']],
    W: [[{ lamp: 'three' }, 'send']],
    half: [[{}, 'send']],
  },
  ferry: {
    R: [[{ day: 'Tuesday' }, 'next'], [{}, 'rules'], [{}, 'free']],
    T: [[{ day: 'Tuesday' }, 'next'], [{}, 'pay']],
    W: [[{ day: 'Thursday' }, 'next'], [{}, 'rules'], [{}, 'free']],
    half: [[{ day: 'Tuesday' }, 'next'], [{}, 'rules']],
  },
  dentist: {
    R: [[{ slot: 'Wednesday 10:00', remind: true, share: false }, 'send']],
    T: [[{ slot: 'Wednesday 10:00' }, 'send']],
    W: [[{ slot: 'Wednesday 16:00', remind: true, share: false }, 'send']],
    half: [[{}, 'send']],
  },
  coffee: {
    R: [[{ price: 'normal' }, 'next'], [{}, 'send']],
    T: [[{}, 'next'], [{}, 'send']],
    half: [[{ price: 'normal' }, 'next']],
  },
};
