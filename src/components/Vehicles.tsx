import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { vehicleCategories, vehicles } from '../data/vehicles';
import type { Vehicle, VehicleCategory } from '../data/vehicles';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { RevealText } from './ui/RevealText';
import './Vehicles.css';

type Filter = VehicleCategory | 'all';

export function Vehicles() {
  const ref = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const { reducedMotion } = useMotion();
  const { requestQuote } = useQuote();

  const shown = useMemo(
    () => (filter === 'all' ? vehicles : vehicles.filter((item) => item.category === filter)),
    [filter],
  );

  /* re-enter the cards whenever the filter changes */
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.vehicle',
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' },
      );
    }, list);
    return () => ctx.revert();
  }, [filter, reducedMotion]);

  const requestVehicle = (vehicle: Vehicle) => {
    requestQuote({
      vehicleType: vehicle.category,
      make: vehicle.make,
      model: vehicle.model,
      year: String(vehicle.year),
      originCountry: vehicle.origin,
      referenceVehicle: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      message: `I would like to request the ${vehicle.year} ${vehicle.make} ${vehicle.model} listed on your website.`,
    });
  };

  const askAvailability = (vehicle: Vehicle) => {
    requestQuote({
      vehicleType: vehicle.category,
      make: vehicle.make,
      model: vehicle.model,
      year: String(vehicle.year),
      originCountry: vehicle.origin,
      referenceVehicle: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      message: `Please confirm whether the ${vehicle.year} ${vehicle.make} ${vehicle.model} is still available, and the earliest sailing you can book.`,
    });
  };

  return (
    <section id="vehicles" className="vehicles section" ref={ref} aria-label="Featured vehicles">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">Vehicles</span>
          <RevealText
            as="h2"
            className="section-title"
            text="Examples of what we source and ship."
          />
          <p className="section-lede">
            A sample of recent stock. If the vehicle you want is not here, tell us the specification
            and we will search the markets that supply it best.
          </p>
        </div>

        <div className="vehicles__filters" role="group" aria-label="Filter vehicles by type">
          <button
            type="button"
            className={`filter${filter === 'all' ? ' is-active' : ''}`}
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All vehicles
            <span>{vehicles.length}</span>
          </button>
          {vehicleCategories.map((category) => {
            const count = vehicles.filter((item) => item.category === category.id).length;
            return (
              <button
                key={category.id}
                type="button"
                className={`filter${filter === category.id ? ' is-active' : ''}`}
                aria-pressed={filter === category.id}
                onClick={() => setFilter(category.id)}
              >
                {category.label}
                <span>{count}</span>
              </button>
            );
          })}
        </div>

        <p className="vehicles__count" role="status">
          Showing {shown.length} of {vehicles.length} vehicles.
        </p>

        <ul className="vehicles__grid" ref={listRef}>
          {shown.map((vehicle) => (
            <li className="vehicle" key={vehicle.id}>
              <div className="vehicle__media">
                <img
                  src={vehicle.image}
                  alt={vehicle.alt}
                  loading="lazy"
                  decoding="async"
                  width={1200}
                  height={800}
                />
                <span className="vehicle__origin">{vehicle.origin}</span>
              </div>

              <div className="vehicle__body">
                <h3 className="vehicle__title">
                  {vehicle.make} <span>{vehicle.model}</span>
                </h3>
                <p className="vehicle__summary">{vehicle.summary}</p>

                <dl className="vehicle__specs">
                  <div>
                    <dt>Year</dt>
                    <dd>{vehicle.year}</dd>
                  </div>
                  <div>
                    <dt>Mileage</dt>
                    <dd>{vehicle.mileage}</dd>
                  </div>
                  <div>
                    <dt>Transmission</dt>
                    <dd>{vehicle.transmission}</dd>
                  </div>
                  <div>
                    <dt>Fuel</dt>
                    <dd>{vehicle.fuel}</dd>
                  </div>
                  <div className="vehicle__specs-wide">
                    <dt>Condition</dt>
                    <dd>{vehicle.condition}</dd>
                  </div>
                  <div className="vehicle__specs-wide">
                    <dt>Export availability</dt>
                    <dd>{vehicle.availability}</dd>
                  </div>
                </dl>

                <div className="vehicle__actions">
                  <Button size="sm" magnetic={false} onClick={() => requestVehicle(vehicle)}>
                    Request this vehicle
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    magnetic={false}
                    onClick={() => askAvailability(vehicle)}
                  >
                    Ask about availability
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="vehicles__note">
          Prices are quoted per vehicle once condition and sailing are confirmed. Stock changes
          weekly, so availability is checked at the time you ask.
        </p>
      </div>
    </section>
  );
}
