export type ProcessStep = {
  id: string;
  index: string;
  title: string;
  body: string;
  detail: string[];
  duration: string;
  image: string;
  alt: string;
};

export const processSteps: ProcessStep[] = [
  {
    id: 'brief',
    index: '01',
    title: 'Tell us what vehicle you need',
    body: 'Send the make, model, year range, budget and destination port. If you are not certain, describe how the vehicle will be used and we will suggest options that suit the roads and fuel available where you live.',
    detail: ['Written brief confirmed', 'Budget banding agreed', 'Destination port checked'],
    duration: 'Day 1',
    image: '/media/image/process_01_brief.png',
    alt: 'A consultant reviewing a customer vehicle brief at a desk.',
  },
  {
    id: 'sourcing',
    index: '02',
    title: 'We source and verify suitable options',
    body: 'Our buyers search dealer stock, auction listings and trade partners in the origin country. You receive a shortlist with photographs, history reports, and the true landed cost of each option.',
    detail: ['Auction and dealer search', 'History and title check', 'Shortlist with landed cost'],
    duration: 'Day 2 to 7',
    image: '/media/image/process_02_sourcing.png',
    alt: 'Rows of vehicles waiting in an export yard at first light.',
  },
  {
    id: 'inspection',
    index: '03',
    title: 'Every vehicle receives a detailed inspection',
    body: 'An independent inspector examines the body, structure, engine, transmission, electronics and service history. You receive photographs, a fault list and a written recommendation before any money moves.',
    detail: ['Independent inspector', 'Photographic fault list', 'Written recommendation'],
    duration: 'Day 7 to 10',
    image: '/media/image/process_03_inspection.png',
    alt: 'An inspector examining a vehicle under workshop lighting.',
  },
  {
    id: 'documents',
    index: '04',
    title: 'We manage purchase and export documentation',
    body: 'We handle the purchase, the title transfer, the export declaration and the bill of lading. Payment instructions are issued once, in writing, and confirmed by telephone before you send anything.',
    detail: ['Title transfer', 'Export declaration', 'Bill of lading issued'],
    duration: 'Day 10 to 16',
    image: '/media/image/process_04_documents.png',
    alt: 'Export documents laid out and signed on a desk.',
  },
  {
    id: 'shipping',
    index: '05',
    title: 'Your vehicle is loaded and shipped',
    body: 'We book the sailing, deliver the vehicle to the terminal and supervise loading, whether that is a container, a shared container or a Roll On Roll Off vessel. Loading photographs are sent the same day.',
    detail: ['Terminal delivery', 'Loading supervised', 'Photographs sent same day'],
    duration: 'Day 16 to 24',
    image: '/media/image/process_05_loading.png',
    alt: 'A vehicle being driven onto a vessel at a loading berth.',
  },
  {
    id: 'delivery',
    index: '06',
    title: 'You receive updates until final delivery',
    body: 'You get the sailing schedule, vessel position updates, arrival notice and customs paperwork. Our team stays with you through clearance and, where you ask for it, final delivery to your address.',
    detail: ['Vessel updates', 'Customs paperwork', 'Support until handover'],
    duration: 'Day 24 onward',
    image: '/media/image/process_06_delivery.png',
    alt: 'A delivered vehicle being handed over to its owner.',
  },
];
