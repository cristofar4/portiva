export type Service = {
  id: string;
  title: string;
  body: string;
  points: string[];
  image: string;
  alt: string;
};

export const services: Service[] = [
  {
    id: 'sourcing',
    title: 'Global vehicle sourcing',
    body: 'We buy from dealer stock, trade partners and auction houses across North America, Europe, Japan and the Gulf, and we tell you what a vehicle truly costs once it reaches your port.',
    points: ['Auction and dealer access', 'Landed cost before you commit'],
    image: '/media/image/service_sourcing.png',
    alt: 'Vehicles lined up in a sourcing yard.',
  },
  {
    id: 'inspection',
    title: 'Vehicle inspection',
    body: 'Independent inspectors check structure, mechanicals, electronics and service history, then send a photographic report. The inspector never works for the seller.',
    points: ['Third party inspectors', 'Photographic condition report'],
    image: '/media/image/service_inspection.png',
    alt: 'A vehicle raised on a lift during inspection.',
  },
  {
    id: 'purchase',
    title: 'Purchase assistance',
    body: 'We negotiate, verify the seller, confirm the title is clear and complete the purchase on your behalf. Payment instructions are issued once and confirmed by telephone.',
    points: ['Seller verification', 'Clear title confirmed'],
    image: '/media/image/service_purchase.png',
    alt: 'A purchase agreement being reviewed.',
  },
  {
    id: 'documentation',
    title: 'Export documentation',
    body: 'Title, invoice, export declaration, bill of lading and any certificate your destination requires. Prepared by our documentation team and checked twice before filing.',
    points: ['Declaration filed correctly', 'Documents checked twice'],
    image: '/media/image/service_documentation.png',
    alt: 'Export paperwork prepared in a documentation office.',
  },
  {
    id: 'container',
    title: 'Container shipping',
    body: 'Sole use or shared containers for higher value and lower profile vehicles. The vehicle is braced and lashed, and the seal number is recorded on your paperwork.',
    points: ['Sole use or shared', 'Seal number recorded'],
    image: '/media/image/service_container.png',
    alt: 'A container being loaded at a terminal.',
  },
  {
    id: 'roro',
    title: 'Roll On Roll Off shipping',
    body: 'The efficient route for running vehicles, vans and trucks. Your vehicle is driven aboard, secured on deck and driven off at the destination terminal.',
    points: ['Best value for running vehicles', 'Frequent sailings'],
    image: '/media/image/service_roro.png',
    alt: 'A Roll On Roll Off vessel at a loading berth.',
  },
  {
    id: 'customs',
    title: 'Customs support',
    body: 'We prepare the arrival file, brief your clearing agent and answer valuation questions. Where we hold a local partner, we can manage clearance for you directly.',
    points: ['Arrival file prepared', 'Local partners in key ports'],
    image: '/media/image/service_customs.png',
    alt: 'A customs office at a port of entry.',
  },
  {
    id: 'delivery',
    title: 'Final destination delivery',
    body: 'Collection from the port and delivery to your address, with a handover check, signed delivery note and the keys placed in your hand.',
    points: ['Port collection arranged', 'Signed handover note'],
    image: '/media/image/service_delivery.png',
    alt: 'A vehicle carrier arriving on a residential street.',
  },
];
