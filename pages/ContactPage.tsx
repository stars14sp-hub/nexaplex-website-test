import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import AmbientWave from '../components/AmbientWave';

const SERVICES = {
  'employee-portal': { label: 'SharePoint intranet or employee portal', packageName: 'Employee Portal Launch', price: 'Projects start at $8,500.' },
  'workflow-automation': { label: 'Power Automate workflows', packageName: 'Workflow Automation Starter', price: 'Projects start at $2,500.' },
  'document-management': { label: 'Document management', packageName: 'Document Management Foundation', price: 'Projects start at $4,500.' },
  'microsoft-365-support': { label: 'Ongoing Microsoft 365 support', packageName: 'Monthly Microsoft 365 Support', price: 'Essentials: $750/month for up to 5 hours. Plus: $1,250/month for up to 10 hours.' },
  'other': { label: 'Another Microsoft 365 project', packageName: '', price: 'Pricing depends on the scope.' },
} as const;
type Service = keyof typeof SERVICES;
type Timing = 'soon' | 'quarter' | 'later' | 'exploring';
type Budget = 'fits' | 'below' | 'unknown';
const inputClass = 'mt-2 min-h-12 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600';

function nextStep(service: Service, timing: Timing, budget: Budget) {
  if (budget === 'below' && service !== 'other') return { title: 'Review pricing before booking', detail: 'This is below the starting price for the service you selected. If the scope or budget changes, tell us what you have in mind.' };
  if (budget === 'unknown' || timing === 'later' || timing === 'exploring' || service === 'other') return { title: 'Plan your next step', detail: 'Start with the package details. If you need help defining what to build or fix, you can ask about a paid assessment.' };
  return { title: 'Your next step: a 15-minute fit call', detail: service === 'microsoft-365-support' ? 'Bring the first Microsoft 365 task you’d like to hand off.' : 'We’ll discuss what you need and whether there’s a fit. Technical assessment or recommendations are quoted separately.' };
}

const ContactPage: React.FC = () => {
  const location = useLocation();
  const candidate = new URLSearchParams(location.search).get('package') ?? '';
  const packageId = Object.prototype.hasOwnProperty.call(SERVICES, candidate) && candidate !== 'other' ? candidate as Service : '';
  return <Intake key={packageId} packageId={packageId} />;
};

function Intake({ packageId }: { packageId: Service | '' }) {
  const [service, setService] = useState<Service | ''>(packageId);
  const [size, setSize] = useState('');
  const [timing, setTiming] = useState<Timing | ''>('');
  const [budget, setBudget] = useState<Budget | ''>('');
  const [result, setResult] = useState<ReturnType<typeof nextStep> | null>(null);
  const selected = service ? SERVICES[service] : null;
  const preselected = packageId && service === packageId;
  function sample(kind: 'ready' | 'planning' | 'support') {
    setService(kind === 'support' ? 'microsoft-365-support' : packageId || 'employee-portal');
    setSize(kind === 'support' ? '20–99' : '100–499');
    setTiming(kind === 'planning' ? 'exploring' : 'soon');
    setBudget(kind === 'planning' ? 'unknown' : 'fits');
    setResult(null);
  }
  return (
    <main className="relative bg-slate-50 pb-24 pt-32">
      <div className="contact-wave-zone" aria-hidden="true"><AmbientWave variant="contact" /></div>
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-slate-900"><strong>Test site only.</strong> Use the sample answers. Nothing is saved, emailed, booked, or charged.</div>
        <header className="mb-8 max-w-3xl">
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-slate-700">Project inquiry</p>
          <h1 className="text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">Tell me about your project</h1>
          <p className="mt-4 text-lg text-slate-700">Share a few details about what your team needs. I’ll help you find the right next step for SharePoint, Microsoft 365, or workflow automation.</p>
        </header>
        <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <section aria-labelledby="project-details" className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
            <h2 id="project-details" className="text-2xl font-bold text-slate-900">Project details</h2>
            <p className="mt-2 text-sm text-slate-600">Try a sample or choose your own answers.</p>
            <div className="mb-6 mt-3 flex flex-wrap gap-2">
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('ready')}>Ready to start</button>
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('planning')}>Still planning</button>
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('support')}>Monthly support</button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); if (service && timing && budget && size) setResult(nextStep(service, timing, budget)); }}>
              {preselected && selected && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm">Selected package: <strong>{selected.packageName}</strong></p>}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-slate-900">What do you need?
                  <select className={inputClass} required value={service} onChange={(e) => { const value = e.target.value as Service | ''; setService(value); setBudget(value === 'other' ? 'unknown' : ''); setResult(null); }}>
                    <option value="">Select a service</option>{Object.entries(SERVICES).map(([id, data]) => <option key={id} value={id}>{data.label}</option>)}
                  </select>
                </label>
                <label className="text-sm font-bold text-slate-900">How many people will use it?
                  <select className={inputClass} required value={size} onChange={(e) => { setSize(e.target.value); setResult(null); }}>
                    <option value="">Select team size</option>{['Under 20', '20–99', '100–499', '500+', 'Not sure yet'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label className="text-sm font-bold text-slate-900">When would you like to start?
                  <select className={inputClass} required value={timing} onChange={(e) => { setTiming(e.target.value as Timing | ''); setResult(null); }}>
                    <option value="">Select a timeline</option><option value="soon">Within 30 days</option><option value="quarter">In 1–3 months</option><option value="later">More than 3 months from now</option><option value="exploring">Still exploring</option>
                  </select>
                </label>
                <label className="text-sm font-bold text-slate-900">Where are you on budget?
                  <select className={inputClass} required value={budget} onChange={(e) => { setBudget(e.target.value as Budget | ''); setResult(null); }}>
                    <option value="">Select a budget status</option>{service !== 'other' && <><option value="fits">The starting price fits</option><option value="below">Below the starting price</option></>}<option value="unknown">Not set yet</option>
                  </select>
                </label>
              </div>
              <p className="mt-4 text-sm text-slate-700" aria-live="polite">{selected?.price ?? 'Choose a service to see its starting price.'}</p>
              <button type="submit" className="mt-5 w-full rounded-xl bg-slate-900 px-5 py-3 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 sm:w-auto">Preview my next step</button>
            </form>
            {result && <section aria-live="polite" className="mt-6 rounded-xl border-l-4 border-amber-500 bg-slate-50 p-4"><h3 className="font-bold text-slate-900">{result.title}</h3><p className="mt-2 text-slate-700">{result.detail}</p><p className="mt-2 text-sm text-slate-600">Simulation only. No booking link or confirmation is sent.</p></section>}
          </section>
          <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Already working with NexaPlex?</h2>
            <p className="mt-2 text-slate-700">Existing clients and referrals can still email me directly.</p>
            <a className="mt-2 inline-block break-all font-semibold text-slate-900 underline" href="mailto:hello@nexaplexwebhub.com">hello@nexaplexwebhub.com</a>
            <hr className="my-5 border-slate-200" />
            <h2 className="text-lg font-bold text-slate-900">Need technical recommendations?</h2>
            <p className="mt-2 text-slate-700">A fit call is for discussing your goals. A 30-minute strategy audit is a separate $100 service. Checkout is disabled on this preview.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default ContactPage;
