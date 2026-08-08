export type Advantage = {
  id: string;
  title: string;
  body: string;
  /** Short factual line used in the comparison column. */
  standard: string;
  portiva: string;
};

export const advantages: Advantage[] = [
  {
    id: 'sourcing',
    title: 'Verified vehicle sourcing',
    body: 'Every vehicle is traced to a named seller with a clear title. We check the history record, the mileage record and any finance or salvage marker before it reaches your shortlist.',
    standard: 'Listing photographs and a seller description',
    portiva: 'Named seller, clear title and a checked history record',
  },
  {
    id: 'inspection',
    title: 'Independent inspection reports',
    body: 'Inspections are carried out by a third party who is paid by us, never by the seller. You receive the full fault list, not a summary written to close a sale.',
    standard: 'Inspection arranged by the selling dealer',
    portiva: 'Third party inspector and a complete photographic fault list',
  },
  {
    id: 'documents',
    title: 'Clear documentation',
    body: 'Title, invoice, export declaration and bill of lading are prepared by our own team and checked twice. Errors on these documents are what hold vehicles at the destination port.',
    standard: 'Documents forwarded as received',
    portiva: 'Prepared in house, checked twice before filing',
  },
  {
    id: 'payment',
    title: 'Secure payment guidance',
    body: 'Bank details are issued once, in writing, on company letterhead, and confirmed by telephone. We will never send revised account details by message or email alone.',
    standard: 'Account details sent by email',
    portiva: 'Issued once and confirmed by telephone before any transfer',
  },
  {
    id: 'shipping',
    title: 'Flexible shipping options',
    body: 'Roll On Roll Off, shared container or sole use container. We recommend the option that suits the value and condition of the vehicle, and we explain the difference in cost.',
    standard: 'One method offered',
    portiva: 'Three methods compared with the cost written out',
  },
  {
    id: 'updates',
    title: 'Shipment progress updates',
    body: 'Loading photographs, sailing confirmation, vessel position and arrival notice. You are told when something changes rather than having to ask.',
    standard: 'Updates on request',
    portiva: 'Loading photographs, sailing updates and arrival notice sent to you',
  },
  {
    id: 'support',
    title: 'Customer support until delivery',
    body: 'Our responsibility ends at handover, not at the port gate. We brief your clearing agent, answer valuation questions and stay reachable until the keys are in your hand.',
    standard: 'Support ends when the vessel sails',
    portiva: 'Support continues through clearance and final handover',
  },
];
