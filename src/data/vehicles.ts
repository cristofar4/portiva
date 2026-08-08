export type VehicleCategory =
  | 'sedan'
  | 'luxury'
  | 'suv'
  | 'pickup'
  | 'van'
  | 'truck';

export const vehicleCategories: { id: VehicleCategory; label: string }[] = [
  { id: 'sedan', label: 'Sedans' },
  { id: 'luxury', label: 'Luxury vehicles' },
  { id: 'suv', label: 'Sport utility vehicles' },
  { id: 'pickup', label: 'Pickup trucks' },
  { id: 'van', label: 'Commercial vans' },
  { id: 'truck', label: 'Heavy trucks' },
];

export type Vehicle = {
  id: string;
  category: VehicleCategory;
  make: string;
  model: string;
  year: number;
  mileage: string;
  transmission: string;
  fuel: string;
  condition: string;
  origin: string;
  availability: string;
  summary: string;
  image: string;
  alt: string;
};

/** Representative stock. Availability is indicative and confirmed on request. */
export const vehicles: Vehicle[] = [
  {
    id: 'camry-2021',
    category: 'sedan',
    make: 'Toyota',
    model: 'Camry SE',
    year: 2021,
    mileage: '54,300 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    condition: 'Excellent, no accident record',
    origin: 'United States',
    availability: 'Ready to book, sails within 3 weeks',
    summary:
      'A dependable saloon for daily distance driving, with service history and a clean title from a single owner.',
    image: '/media/image/vehicle_sedan.png',
    alt: 'A silver saloon photographed in an export yard.',
  },
  {
    id: 'sclass-2020',
    category: 'luxury',
    make: 'Mercedes Benz',
    model: 'S 450 4MATIC',
    year: 2020,
    mileage: '61,800 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    condition: 'Excellent, full main dealer history',
    origin: 'Germany',
    availability: 'Container shipping recommended, 4 to 5 weeks',
    summary:
      'A carefully kept executive saloon with rear comfort package. Recommended for sole use container shipping.',
    image: '/media/image/vehicle_luxury.png',
    alt: 'A dark executive saloon under low warehouse lighting.',
  },
  {
    id: 'prado-2019',
    category: 'suv',
    make: 'Toyota',
    model: 'Land Cruiser Prado TX',
    year: 2019,
    mileage: '88,500 km',
    transmission: 'Automatic',
    fuel: 'Diesel',
    condition: 'Very good, minor cosmetic marks',
    origin: 'Japan',
    availability: 'Roll On Roll Off, sails within 2 weeks',
    summary:
      'Built for rough surfaces and long service life. Diesel, high ground clearance and parts availability in most markets.',
    image: '/media/image/vehicle_suv.png',
    alt: 'A large sport utility vehicle parked at a shipping yard.',
  },
  {
    id: 'f150-2022',
    category: 'pickup',
    make: 'Ford',
    model: 'F 150 XLT SuperCrew',
    year: 2022,
    mileage: '42,100 km',
    transmission: 'Automatic',
    fuel: 'Petrol',
    condition: 'Excellent, one owner',
    origin: 'United States',
    availability: 'Ready to book, sails within 3 weeks',
    summary:
      'A working pickup with crew cab and tow package, suited to construction, agriculture and site transport.',
    image: '/media/image/vehicle_pickup.png',
    alt: 'A crew cab pickup truck at an export terminal.',
  },
  {
    id: 'sprinter-2021',
    category: 'van',
    make: 'Mercedes Benz',
    model: 'Sprinter 314 CDI',
    year: 2021,
    mileage: '96,400 km',
    transmission: 'Manual',
    fuel: 'Diesel',
    condition: 'Good, commercial use, serviced',
    origin: 'United Kingdom',
    availability: 'Roll On Roll Off, 3 to 4 weeks',
    summary:
      'A long wheelbase panel van for delivery and passenger conversion work, with full service record.',
    image: '/media/image/vehicle_van.png',
    alt: 'A white panel van ready for loading.',
  },
  {
    id: 'actros-2018',
    category: 'truck',
    make: 'Mercedes Benz',
    model: 'Actros 1845 tractor unit',
    year: 2018,
    mileage: '412,000 km',
    transmission: 'Automated manual',
    fuel: 'Diesel',
    condition: 'Good, fleet maintained',
    origin: 'Germany',
    availability: 'Breakbulk or Roll On Roll Off, 5 to 6 weeks',
    summary:
      'A fleet maintained tractor unit with complete maintenance records, suitable for long distance haulage.',
    image: '/media/image/vehicle_truck.png',
    alt: 'A heavy truck tractor unit at a port.',
  },
];
