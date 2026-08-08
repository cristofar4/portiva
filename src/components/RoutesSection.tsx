import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import {
  destinationPorts,
  findPort,
  lanes,
  originPorts,
} from '../data/routes';
import type { Port } from '../data/routes';
import { estimateTransit, originCountries, representativeOriginPort } from '../shared/quote';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { RevealText } from './ui/RevealText';
import './RoutesSection.css';

/* Schematic projection. The frame is cropped to the trading area we serve so
   the lanes stay legible. It is a diagram, not a tracking map. */
const VIEW = { w: 1000, h: 470 };
const BOUNDS = { minLng: -100, maxLng: 152, minLat: -42, maxLat: 64 };

function project(port: Port) {
  const x = ((port.lng - BOUNDS.minLng) / (BOUNDS.maxLng - BOUNDS.minLng)) * VIEW.w;
  const y = ((BOUNDS.maxLat - port.lat) / (BOUNDS.maxLat - BOUNDS.minLat)) * VIEW.h;
  return { x, y };
}

function arcPath(from: Port, to: Port) {
  const a = project(from);
  const b = project(to);
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  // Bow the line away from the straight run so crossing lanes stay readable.
  const lift = Math.min(120, length * 0.22);
  const cx = midX - (dy / length) * lift;
  const cy = midY + (dx / length) * lift;
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

const featured = lanes.filter((lane) => lane.featured);

export function RoutesSection() {
  const ref = useRef<HTMLElement>(null);
  const { reducedMotion } = useMotion();
  const { requestQuote } = useQuote();

  const [originCountry, setOriginCountry] = useState(originCountries[0]);
  const [destinationId, setDestinationId] = useState(destinationPorts[0].id);
  const [hovered, setHovered] = useState<string | null>(null);

  const origin = representativeOriginPort(originCountry);
  const destination = findPort(destinationId);

  const selection = useMemo(() => {
    if (!origin || !destination) return null;
    const [low, high] = estimateTransit(origin.id, destination.id);
    const published = lanes.find(
      (lane) => lane.origin === origin.id && lane.destination === destination.id,
    );
    return {
      path: arcPath(origin, destination),
      low,
      high,
      frequency: published?.frequency ?? 'Sailings arranged on request',
      methods: published?.methods ?? 'Container and Roll On Roll Off',
      published: Boolean(published),
    };
  }, [origin, destination]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;

    const ctx = gsap.context(() => {
      // The live selection path redraws on every change, so it is left alone.
      const paths = gsap.utils.toArray<SVGPathElement>('.routes__lane:not(.routes__lane--live)');
      paths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });

      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.8,
        stagger: 0.16,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: '.routes__map', start: 'top 78%', once: true },
      });

      gsap.from('.routes__node', {
        autoAlpha: 0,
        scale: 0.4,
        transformOrigin: 'center',
        duration: 0.7,
        stagger: 0.05,
        ease: 'back.out(2)',
        scrollTrigger: { trigger: '.routes__map', start: 'top 78%', once: true },
      });

      gsap.from('.routes__lane-row', {
        autoAlpha: 0,
        x: -22,
        duration: 0.8,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.routes__list', start: 'top 85%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section id="routes" className="routes section" ref={ref} aria-label="Shipping routes">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">Shipping routes</span>
          <RevealText
            as="h2"
            className="section-title"
            text="Lanes we run, and the time they usually take."
          />
          <p className="section-lede">
            These are the corridors we book most often. Transit times are port to port and depend on
            the sailing schedule, the weather and terminal congestion.
          </p>
        </div>

        <div className="routes__layout">
          <div className="routes__map">
            <svg
              viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
              className="routes__svg"
              role="img"
              aria-label="Schematic diagram of shipping lanes between loading ports and destination ports"
            >
              <defs>
                <linearGradient id="laneGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8c4d2f" />
                  <stop offset="100%" stopColor="#d98a5f" />
                </linearGradient>
              </defs>

              {/* graticule */}
              <g className="routes__grid" aria-hidden="true">
                {Array.from({ length: 13 }, (_, i) => {
                  const x = (i / 12) * VIEW.w;
                  return <line key={`v${i}`} x1={x} y1={0} x2={x} y2={VIEW.h} />;
                })}
                {Array.from({ length: 7 }, (_, i) => {
                  const y = (i / 6) * VIEW.h;
                  return <line key={`h${i}`} x1={0} y1={y} x2={VIEW.w} y2={y} />;
                })}
                <line
                  className="routes__equator"
                  x1={0}
                  y1={((BOUNDS.maxLat - 0) / (BOUNDS.maxLat - BOUNDS.minLat)) * VIEW.h}
                  x2={VIEW.w}
                  y2={((BOUNDS.maxLat - 0) / (BOUNDS.maxLat - BOUNDS.minLat)) * VIEW.h}
                />
              </g>

              {/* published lanes */}
              <g fill="none">
                {featured.map((lane) => {
                  const from = findPort(lane.origin);
                  const to = findPort(lane.destination);
                  if (!from || !to) return null;
                  return (
                    <path
                      key={lane.id}
                      className={`routes__lane${hovered === lane.id ? ' is-hovered' : ''}`}
                      d={arcPath(from, to)}
                    />
                  );
                })}
                {selection && <path className="routes__lane routes__lane--live" d={selection.path} />}
              </g>

              {/* ports */}
              <g className="routes__nodes">
                {[...originPorts, ...destinationPorts].map((port) => {
                  const { x, y } = project(port);
                  const isSelected = port.id === origin?.id || port.id === destination?.id;
                  return (
                    <g
                      key={port.id}
                      className={`routes__node${isSelected ? ' is-selected' : ''}`}
                      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
                    >
                      <circle r={isSelected ? 6 : 3.4} />
                      <text
                        x={port.label?.dx ?? 9}
                        y={port.label?.dy ?? 4}
                        textAnchor={port.label?.anchor ?? 'start'}
                      >
                        {port.city}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            <p className="routes__disclaimer">
              This diagram shows the lanes we serve. It is not a live vessel tracking map.
            </p>
          </div>

          <div className="routes__panel">
            <div className="routes__selector">
              <h3>Check a route</h3>

              <label className="field">
                <span className="field__label">Origin country</span>
                <select
                  value={originCountry}
                  onChange={(event) => setOriginCountry(event.target.value)}
                >
                  {originCountries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span className="field__label">Destination port</span>
                <select
                  value={destinationId}
                  onChange={(event) => setDestinationId(event.target.value)}
                >
                  {destinationPorts.map((port) => (
                    <option key={port.id} value={port.id}>
                      {port.city}, {port.country}
                    </option>
                  ))}
                </select>
              </label>

              {selection && origin && destination && (
                <div className="routes__result">
                  <p className="routes__result-lane">
                    {origin.city}, {origin.country} to {destination.city}, {destination.country}
                  </p>
                  <p className="routes__result-range">
                    <strong>
                      {selection.low} to {selection.high} days
                    </strong>
                    <span>Estimated port to port sailing time</span>
                  </p>
                  <dl className="routes__result-meta">
                    <div>
                      <dt>Frequency</dt>
                      <dd>{selection.frequency}</dd>
                    </div>
                    <div>
                      <dt>Methods</dt>
                      <dd>{selection.methods}</dd>
                    </div>
                  </dl>
                  <p className="routes__result-note">
                    This is an estimate for planning, not a guaranteed delivery date. Your booking
                    confirmation carries the scheduled sailing and arrival window.
                  </p>
                  <Button
                    variant="ghost"
                    magnetic={false}
                    onClick={() =>
                      requestQuote({
                        originCountry,
                        destinationCountry: destination.country,
                        destinationPort: destination.id,
                        message: `Please quote shipping from ${origin.country} to ${destination.city}, ${destination.country}.`,
                      })
                    }
                  >
                    Quote this route
                  </Button>
                </div>
              )}
            </div>

            <ul className="routes__list">
              {featured.map((lane) => {
                const from = findPort(lane.origin);
                const to = findPort(lane.destination);
                if (!from || !to) return null;
                return (
                  <li
                    className="routes__lane-row"
                    key={lane.id}
                    onMouseEnter={() => setHovered(lane.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <span className="routes__lane-name">
                      {from.country} to {to.city}
                    </span>
                    <span className="routes__lane-days">
                      {lane.transitDays[0]} to {lane.transitDays[1]} days
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
