import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from '../lib/gsap';
import { shippingMethods } from '../data/routes';
import { vehicleCategories } from '../data/vehicles';
import {
  destinationCountries,
  emptyQuote,
  estimateQuote,
  formatMoney,
  originCountries,
  portsForCountry,
  validateQuote,
} from '../shared/quote';
import type { QuoteErrors, QuotePayload } from '../shared/quote';
import { useMotion } from '../lib/MotionProvider';
import { useQuote } from '../lib/QuoteProvider';
import { Button } from './ui/Button';
import { RevealText } from './ui/RevealText';
import './QuoteSection.css';

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function QuoteSection() {
  const ref = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<QuotePayload>(emptyQuote);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof QuotePayload, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const { reducedMotion } = useMotion();
  const { prefill, token } = useQuote();

  /* fields pushed in from a vehicle card or the route selector */
  useEffect(() => {
    if (!token) return;
    setValues((current) => ({ ...current, ...prefill }));
    setStatus('idle');
  }, [prefill, token]);

  const ports = useMemo(
    () => portsForCountry(values.destinationCountry),
    [values.destinationCountry],
  );

  const estimate = useMemo(
    () =>
      estimateQuote({
        vehicleType: values.vehicleType,
        originCountry: values.originCountry,
        destinationPort: values.destinationPort,
        shippingMethod: values.shippingMethod,
      }),
    [values.vehicleType, values.originCountry, values.destinationPort, values.shippingMethod],
  );

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion) return;
    const ctx = gsap.context(() => {
      gsap.from('.quote__field', {
        autoAlpha: 0,
        y: 22,
        duration: 0.7,
        stagger: 0.035,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.quote__form', start: 'top 80%', once: true },
      });
      // Vertical only: a positive x offset would widen the page before the
      // panel animates in.
      gsap.from('.quote__aside', {
        autoAlpha: 0,
        y: 30,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: '.quote__form', start: 'top 80%', once: true },
      });
    }, root);
    return () => ctx.revert();
  }, [reducedMotion]);

  const setField = (key: keyof QuotePayload, value: string) => {
    setValues((current) => {
      const next = { ...current, [key]: value };
      // Changing the destination country invalidates a port from the old one.
      if (key === 'destinationCountry') next.destinationPort = '';
      return next;
    });
    if (touched[key]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[key];
        return next;
      });
    }
  };

  const blurField = (key: keyof QuotePayload) => {
    setTouched((current) => ({ ...current, [key]: true }));
    const found = validateQuote({ ...values });
    setErrors((current) => ({ ...current, [key]: found[key] }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateQuote(values);
    setErrors(found);
    setTouched(
      Object.fromEntries(Object.keys(emptyQuote).map((key) => [key, true])) as Record<
        keyof QuotePayload,
        boolean
      >,
    );

    if (Object.keys(found).length > 0) {
      const firstKey = Object.keys(found)[0];
      const field = formRef.current?.querySelector<HTMLElement>(`[name="${firstKey}"]`);
      field?.focus();
      setStatus('error');
      setServerMessage('Please check the highlighted fields and send again.');
      return;
    }

    setStatus('sending');
    setServerMessage('');

    try {
      const response = await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as {
        ok: boolean;
        message?: string;
        errors?: QuoteErrors;
      };

      if (!response.ok || !payload.ok) {
        if (payload.errors) setErrors(payload.errors);
        setStatus('error');
        setServerMessage(payload.message ?? 'We could not send that request. Please try again.');
        return;
      }

      setStatus('sent');
      setServerMessage(
        payload.message ?? 'Your request has been received. We will reply within one business day.',
      );
    } catch {
      setStatus('error');
      setServerMessage(
        'The request could not reach our server. Please check your connection or email us directly.',
      );
    }
  };

  const fieldProps = (key: keyof QuotePayload) => ({
    name: key,
    value: values[key] ?? '',
    onBlur: () => blurField(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  });

  const fieldClass = (key: keyof QuotePayload) =>
    `field quote__field${errors[key] ? ' field--invalid' : ''}`;

  return (
    <section id="quote" className="quote section" ref={ref} aria-label="Quote estimator">
      <div className="shell">
        <div className="section-head">
          <span className="eyebrow">Quote estimator</span>
          <RevealText
            as="h2"
            className="section-title"
            text="Tell us the vehicle and the destination."
          />
          <p className="section-lede">
            Complete the vehicle type, origin, destination and shipping method to see an indicative
            range straight away. A written quote follows from our team.
          </p>
        </div>

        <div className="quote__layout">
          <form className="quote__form" ref={formRef} onSubmit={onSubmit} noValidate>
            <fieldset className="quote__group" disabled={status === 'sending'}>
              <legend>Your details</legend>
              <div className="quote__fields">
              <label className={fieldClass('fullName')}>
                <span className="field__label">Full name</span>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="As it appears on your documents"
                  {...fieldProps('fullName')}
                  onChange={(event) => setField('fullName', event.target.value)}
                />
                {errors.fullName && (
                  <span className="field__error" id="fullName-error">
                    {errors.fullName}
                  </span>
                )}
              </label>

              <label className={fieldClass('email')}>
                <span className="field__label">Email address</span>
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  {...fieldProps('email')}
                  onChange={(event) => setField('email', event.target.value)}
                />
                {errors.email && (
                  <span className="field__error" id="email-error">
                    {errors.email}
                  </span>
                )}
              </label>

              <label className={fieldClass('phone')}>
                <span className="field__label">Telephone number</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="Include your country code"
                  {...fieldProps('phone')}
                  onChange={(event) => setField('phone', event.target.value)}
                />
                {errors.phone && (
                  <span className="field__error" id="phone-error">
                    {errors.phone}
                  </span>
                )}
              </label>

              <label className={fieldClass('countryOfResidence')}>
                <span className="field__label">Country of residence</span>
                <input
                  type="text"
                  autoComplete="country-name"
                  placeholder="Where you live now"
                  {...fieldProps('countryOfResidence')}
                  onChange={(event) => setField('countryOfResidence', event.target.value)}
                />
                {errors.countryOfResidence && (
                  <span className="field__error" id="countryOfResidence-error">
                    {errors.countryOfResidence}
                  </span>
                )}
              </label>
              </div>
            </fieldset>

            <fieldset className="quote__group" disabled={status === 'sending'}>
              <legend>The vehicle</legend>
              <div className="quote__fields">
              <label className={fieldClass('vehicleType')}>
                <span className="field__label">Vehicle type</span>
                <select
                  {...fieldProps('vehicleType')}
                  onChange={(event) => setField('vehicleType', event.target.value)}
                >
                  <option value="">Choose a type</option>
                  {vehicleCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
                {errors.vehicleType && (
                  <span className="field__error" id="vehicleType-error">
                    {errors.vehicleType}
                  </span>
                )}
              </label>

              <label className={fieldClass('make')}>
                <span className="field__label">
                  Preferred make <span className="field__optional">optional</span>
                </span>
                <input
                  type="text"
                  placeholder="Toyota"
                  {...fieldProps('make')}
                  onChange={(event) => setField('make', event.target.value)}
                />
              </label>

              <label className={fieldClass('model')}>
                <span className="field__label">
                  Preferred model <span className="field__optional">optional</span>
                </span>
                <input
                  type="text"
                  placeholder="Land Cruiser Prado"
                  {...fieldProps('model')}
                  onChange={(event) => setField('model', event.target.value)}
                />
              </label>

              <label className={fieldClass('year')}>
                <span className="field__label">
                  Preferred year <span className="field__optional">optional</span>
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="2020"
                  {...fieldProps('year')}
                  onChange={(event) => setField('year', event.target.value)}
                />
                {errors.year && (
                  <span className="field__error" id="year-error">
                    {errors.year}
                  </span>
                )}
              </label>

              <label className={fieldClass('budget')}>
                <span className="field__label">
                  Maximum budget in US dollars <span className="field__optional">optional</span>
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="25000"
                  {...fieldProps('budget')}
                  onChange={(event) => setField('budget', event.target.value)}
                />
                {errors.budget && (
                  <span className="field__error" id="budget-error">
                    {errors.budget}
                  </span>
                )}
              </label>
              </div>
            </fieldset>

            <fieldset className="quote__group" disabled={status === 'sending'}>
              <legend>Shipping</legend>
              <div className="quote__fields">
              <label className={fieldClass('originCountry')}>
                <span className="field__label">Origin country</span>
                <select
                  {...fieldProps('originCountry')}
                  onChange={(event) => setField('originCountry', event.target.value)}
                >
                  <option value="">Choose a country</option>
                  {originCountries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {errors.originCountry && (
                  <span className="field__error" id="originCountry-error">
                    {errors.originCountry}
                  </span>
                )}
              </label>

              <label className={fieldClass('destinationCountry')}>
                <span className="field__label">Destination country</span>
                <select
                  {...fieldProps('destinationCountry')}
                  onChange={(event) => setField('destinationCountry', event.target.value)}
                >
                  <option value="">Choose a country</option>
                  {destinationCountries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {errors.destinationCountry && (
                  <span className="field__error" id="destinationCountry-error">
                    {errors.destinationCountry}
                  </span>
                )}
              </label>

              <label className={fieldClass('destinationPort')}>
                <span className="field__label">Destination port</span>
                <select
                  {...fieldProps('destinationPort')}
                  onChange={(event) => setField('destinationPort', event.target.value)}
                  disabled={!values.destinationCountry || status === 'sending'}
                >
                  <option value="">
                    {values.destinationCountry ? 'Choose a port' : 'Choose a country first'}
                  </option>
                  {ports.map((port) => (
                    <option key={port.id} value={port.id}>
                      {port.city}
                    </option>
                  ))}
                </select>
                {errors.destinationPort && (
                  <span className="field__error" id="destinationPort-error">
                    {errors.destinationPort}
                  </span>
                )}
              </label>

              <label className={fieldClass('shippingMethod')}>
                <span className="field__label">Shipping method</span>
                <select
                  {...fieldProps('shippingMethod')}
                  onChange={(event) => setField('shippingMethod', event.target.value)}
                >
                  <option value="">Choose a method</option>
                  {shippingMethods.map((method) => (
                    <option key={method.id} value={method.id}>
                      {method.label}
                    </option>
                  ))}
                </select>
                {errors.shippingMethod ? (
                  <span className="field__error" id="shippingMethod-error">
                    {errors.shippingMethod}
                  </span>
                ) : (
                  <span className="field__hint">
                    {shippingMethods.find((method) => method.id === values.shippingMethod)?.note ??
                      'Roll On Roll Off suits running vehicles, containers suit higher value cars.'}
                  </span>
                )}
              </label>

              <label className={`${fieldClass('message')} quote__field--wide`}>
                <span className="field__label">
                  Additional message <span className="field__optional">optional</span>
                </span>
                <textarea
                  rows={4}
                  placeholder="Anything else we should know, for example a delivery deadline or a specific specification."
                  {...fieldProps('message')}
                  onChange={(event) => setField('message', event.target.value)}
                />
                {errors.message && (
                  <span className="field__error" id="message-error">
                    {errors.message}
                  </span>
                )}
              </label>
              </div>
            </fieldset>

            {values.referenceVehicle ? (
              <p className="quote__reference">
                Linked to a listed vehicle: <strong>{values.referenceVehicle}</strong>
                <button
                  type="button"
                  onClick={() => setField('referenceVehicle', '')}
                  className="quote__reference-clear"
                >
                  Remove
                </button>
              </p>
            ) : null}

            {/* Honeypot. Hidden from people, tempting to bots. */}
            <div className="quote__honeypot" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="quote__submit">
              <Button type="submit" size="lg" magnetic={false} disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending your request' : 'Send my quote request'}
              </Button>
              <p className="quote__privacy">
                We use your details only to prepare your quote. No third party marketing.
              </p>
            </div>

            <p
              className={`quote__status quote__status--${status}`}
              role="status"
              aria-live="polite"
            >
              {status === 'sending' && 'Sending your request, please wait.'}
              {status !== 'sending' && serverMessage}
            </p>
          </form>

          <aside className="quote__aside" aria-label="Estimated cost">
            <div className="quote__estimate">
              <h3>Estimated export range</h3>

              {estimate ? (
                <>
                  <p className="quote__range">
                    {formatMoney(estimate.low)}
                    <span> to </span>
                    {formatMoney(estimate.high)}
                  </p>
                  <p className="quote__range-note">
                    Indicative range for shipping and export services in {estimate.currency}.
                  </p>
                  <p className="quote__transit">
                    Estimated sailing time {estimate.transitDays[0]} to {estimate.transitDays[1]}{' '}
                    days, port to port.
                  </p>
                  <dl className="quote__lines">
                    {estimate.lines.map((line) => (
                      <div key={line.label}>
                        <dt>{line.label}</dt>
                        <dd>{line.value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <p className="quote__empty">
                  Choose a vehicle type, an origin country, a destination port and a shipping method
                  to see an indicative range.
                </p>
              )}

              <p className="quote__disclaimer">
                This is an estimate, not a quotation. Final prices depend on the vehicle cost,
                inspection, port fees, documentation, customs requirements and the shipping rate in
                force on the day of booking.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
