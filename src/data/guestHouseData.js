export const CHAPTER_CONTACT = {
  fullName: 'IIT (ISM) Alumni Association, Mumbai Chapter',
  shortName: 'ISMAA Mumbai Chapter',
  address:
    'ISM House, Flat-103, Wing-A, Minerals Engineers Co-Op Hsg Soc Ltd, Plot-818-A, Thakur Village, Kandivali East, Mumbai - 400101, Maharashtra, India',
  email: 'mumbai.ismaa@gmail.com',
  landline: '+91 22 2884 6393',
  officeBearers: [
    { name: 'Sri Sunil K. Jha', role: 'Chief Patron', phone: '+91 98925 55188' },
    { name: 'Sri Vijay P. Gupta', role: 'President', phone: '+91 98331 35753' },
    { name: 'Sri Sanjay Verma', role: 'Secretary', phone: '+91 99692 25841' },
    { name: 'Sri Prabhu S.', role: 'Treasurer', phone: '+91 99875 66904' },
    { name: 'Sri Jitendra Pd.', role: 'GH In-charge', phone: '+91 94444 07002' },
  ],
  manager: {
    name: 'Mr. Shyam Dutt R. Savant',
    role: 'Guest House Manager',
    phones: ['+91 99872 72757', '+91 97024 79205'],
  },
}

export const GUEST_HOUSE_TARIFF = [
  {
    category: 'Life Member (Senior Citizen and/or Spouse)',
    limitNote: 'Limited to 5 days (Sponsored: 7 days)',
    memberRoom: 'No Charge (1 Room only)',
    memberFull: '₹1,000 / day',
    sponsoredRoom: '₹2,500 / day',
    sponsoredFull: '₹10,000 / day',
  },
  {
    category: 'Life Members (Not Sr. Citizen)',
    limitNote: '',
    memberRoom: '₹1,500 / day',
    memberFull: '₹6,000 / day',
    sponsoredRoom: '₹2,500 / day',
    sponsoredFull: '₹10,000 / day',
  },
  {
    category: 'Non-Life ISMAA Alumni',
    limitNote: '',
    memberRoom: '₹2,000 / day',
    memberFull: '₹8,000 / day',
    sponsoredRoom: '₹2,500 / day',
    sponsoredFull: '₹10,000 / day',
  },
  {
    category: 'ISM Visiting Teaching Faculty',
    limitNote: '',
    memberRoom: '₹2,000 / day',
    memberFull: 'Not Applicable',
    sponsoredRoom: 'Not Applicable',
    sponsoredFull: 'Not Applicable',
  },
  {
    category: 'IIT (ISM) Trainees / Students only',
    limitNote: '',
    memberRoom: '₹500 / day',
    memberFull: 'Not Applicable',
    sponsoredRoom: 'Not Applicable',
    sponsoredFull: 'Not Applicable',
  },
]

export const GUEST_HOUSE_RULES = [
  'Capacity: 4 AC double-bedded rooms + 1 AC drawing room with 2 common washrooms (max 2 adults & 1 child per room; max 10 adults for full Guest House).',
  'Check-in time: 12:00 Noon | Check-out time: 10:00 AM.',
  '100% of the applicable tariff is payable in advance along with the Requisition Slip to confirm booking.',
  'Cancellation policy: 50% of paid amount is refunded and 50% is forfeited upon cancellation.',
  'No catering facility on site; food can be ordered online or from nearby restaurants. Microwave, induction heater, electric kettles, fridge, washing machine, and basic crockery are available.',
  'No spare mattresses are provided or permitted; pets are not allowed in the Guest House.',
  '10% special discount applies to non-IIT(ISM) original allottee owners of ISM House, Mineral House, and Technopark-1 & 2.',
]

export const GUEST_HOUSE_BANK = {
  bankName: 'Indian Bank, Kandivali East Branch',
  accountName: 'Indian School of Mines Alumni Association, Mumbai Chapter',
  accountNo: 'Savings Bank - 50218129244',
  ifsc: 'IDIB000M765',
  branchAddress: 'Thakur Village, Kandivali (East), Mumbai - 400101',
  upiId: 'ismaamumbai@indianbk',
}
