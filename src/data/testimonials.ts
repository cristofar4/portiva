export type Testimonial = {
  id: string;
  name: string;
  country: string;
  vehicle: string;
  deliveredTo: string;
  quote: string;
  shipped: string;
};

/**
 * Sample testimonials. They are clearly labelled as samples on the page and
 * should be replaced with signed customer statements before launch.
 */
export const testimonials: Testimonial[] = [
  {
    id: 'adeola',
    name: 'Adeola O.',
    country: 'Nigeria',
    vehicle: 'Toyota Highlander, 2020',
    deliveredTo: 'Tin Can Island, Lagos',
    shipped: 'Roll On Roll Off from Baltimore',
    quote:
      'The inspection report showed two faults the seller had not mentioned. Portiva renegotiated the price before I paid anything. The car arrived in the condition described.',
  },
  {
    id: 'kwame',
    name: 'Kwame A.',
    country: 'Ghana',
    vehicle: 'Mercedes Benz Sprinter, 2021',
    deliveredTo: 'Port of Tema',
    shipped: 'Shared container from Montreal',
    quote:
      'I had the sailing schedule, the bill of lading and the arrival notice before I asked for them. Clearance took two days because the file was already complete.',
  },
  {
    id: 'fatima',
    name: 'Fatima H.',
    country: 'Kenya',
    vehicle: 'Land Cruiser Prado, 2019',
    deliveredTo: 'Mombasa, then Nairobi',
    shipped: 'Roll On Roll Off from Yokohama',
    quote:
      'Buying a vehicle from another continent is a matter of trust. Every figure they quoted at the start was the figure I paid at the end, with nothing added later.',
  },
];
