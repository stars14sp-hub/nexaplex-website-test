import React, { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AmbientWave from '../components/AmbientWave';
import PackageGuide from '../components/PackageGuide';

const BOOKING_URL = "https://outlook.office.com/bookwithme/user/476d6b0ef7b1437393a63c08dd37e97f@nexaplexwebhub.com/meetingtype/gvU-45cccEux3i7eDDbA_g2?anonymous&ismsaljsauthenabled&ep=mLinkFromTile";
const TEST_PREVIEW = true;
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
  const [phase, setPhase] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [contact, setContact] = useState({ name: '', email: '', company: '' });
  const inFlight = useRef(false);
  const selected = service ? SERVICES[service] : null;
  const preselected = packageId && service === packageId;
  function sample(kind: 'ready' | 'planning' | 'support') {
    setContact({ name: 'Taylor Example', email: 'taylor@example.com', company: 'Sample Company' });
    setService(kind === 'support' ? 'microsoft-365-support' : packageId || 'employee-portal');
    setSize(kind === 'support' ? '20–99' : '100–499');
    setTiming(kind === 'planning' ? 'exploring' : 'soon');
    setBudget(kind === 'planning' ? 'unknown' : 'fits');
    setResult(null);
  }
  function emailInstead(e: React.MouseEvent<HTMLAnchorElement>) {
    const form = e.currentTarget.closest('form');
    if (!form) return;
    const labels = { soon: 'Within 30 days', quarter: 'In 1–3 months', later: 'More than 3 months from now', exploring: 'Still exploring', fits: 'Starting price fits', below: 'Below the starting price', unknown: 'Not set yet' };
    const notes = form.querySelector<HTMLTextAreaElement>('textarea[name="projectDetails"]')?.value.trim() ?? '';
    const body = [
      `Name: ${contact.name.trim()}`,
      `Work email: ${contact.email.trim()}`,
      `Company: ${contact.company.trim()}`,
      `Service: ${service ? SERVICES[service].label : ''}`,
      `Team size: ${size}`,
      `Timeline: ${timing ? labels[timing] : ''}`,
      `Budget: ${budget ? labels[budget] : ''}`,
      '', notes,
    ].join('\r\n');
    e.currentTarget.href = `mailto:hello@nexaplexwebhub.com?subject=${encodeURIComponent('Project inquiry | NexaPlex')}&body=${encodeURIComponent(body)}`;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (inFlight.current || phase === 'sent' || !service || !timing || !budget || !size || !contact.name.trim() || !contact.email.trim()) return;
    const fields = new FormData(e.currentTarget);
    inFlight.current = true;
    setPhase('sending');
    setResult(null);
    const followup = nextStep(service, timing, budget);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 35000);
    try {
      if (TEST_PREVIEW) {
        setResult(followup);
        setPhase('sent');
        return;
      }
      const response = await fetch("https://formsubmit.co/ajax/hello@nexaplexwebhub.com", {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: contact.name.trim(), email: contact.email.trim(), company: contact.company.trim(),
          service: SERVICES[service].label, teamSize: size, startTimeline: timing, budgetFit: budget,
          message: String(fields.get('projectDetails') || '').trim(),
          _honey: String(fields.get('_honey') || ''),
          _subject: 'New Project Inquiry - NexaPlex', _template: 'table', _captcha: 'false',
        }),
      });
      const receipt = await response.json();
      if (!response.ok || (receipt?.success !== true && receipt?.success !== 'true')) throw new Error('Unconfirmed delivery');
      setResult(followup);
      setPhase('sent');
    } catch {
      setPhase('error');
    } finally {
      window.clearTimeout(timeout);
      inFlight.current = false;
    }
  }
  return (
    <div className="relative pt-32 pb-24 bg-slate-50">
      <div className="contact-wave-zone" aria-hidden="true">
        <AmbientWave variant="contact" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {Date.now() < Date.parse('2027-01-01T00:00:00-06:00') && (
          <section aria-labelledby="year-end-review-title" className="relative mb-12 rounded-3xl border border-[#c9a55c]/50 bg-[#071521] px-6 py-8 text-white shadow-lg sm:px-9 lg:flex lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="mb-3 text-sm font-bold tracking-wide text-[#ead6a7]">Year-End Microsoft 365 Review</p>
              <h2 id="year-end-review-title" className="mb-4 text-3xl font-bold leading-tight sm:text-4xl">Start January knowing what to fix first.</h2>
              <p className="mb-4 leading-relaxed text-slate-200">Approvals stuck in email? Documents hard to find? Get a focused review of one SharePoint site or workflow and a short action plan with three prioritized improvements.</p>
              <p className="text-sm leading-relaxed text-slate-300">The review is a paid service. Start with a free 15-minute call to discuss your goals. We’ll agree on the review’s scope and fee before work begins.</p>
            </div>
            <div className="mt-6 text-center lg:mt-0 lg:shrink-0">
              <a href="https://outlook.office.com/bookwithme/user/476d6b0ef7b1437393a63c08dd37e97f@nexaplexwebhub.com/meetingtype/gvU-45cccEux3i7eDDbA_g2?anonymous&amp;ismsaljsauthenabled&amp;ep=mLinkFromTile" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#ead6a7] px-6 py-3 text-center text-sm font-bold text-[#071521] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">Book a Free 15-Minute Call</a>
              <p className="mt-3 text-center text-sm text-slate-300">Book by December 31, 2026</p>
            </div>
          </section>
        )}

        {/* Main Content Row */}
        <div className="flex flex-col items-start lg:flex-row gap-12 mb-14">
          <div className="flex-1">
            <h1 className="text-5xl font-bold text-slate-900 mb-8 tracking-tight leading-[1.1]">
              Let's Build Something <span className="signature-text-gradient">Significant.</span>
            </h1>
            <p className="text-xl text-slate-600 mb-12 leading-relaxed font-medium">
  Ready to modernize your operations? Complete our project inquiry form or
  schedule a free 15-minute discovery call with <strong>Shital Parikh</strong>,
  Founder &amp; Lead Microsoft 365 Consultant.
</p>
            
            <a href="#project-details" className="mb-6 inline-flex items-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">Start a project inquiry</a>
            <p className="-mt-2 mb-6 max-w-md text-sm leading-relaxed text-slate-600">
              <strong className="text-slate-900">What happens next:</strong> I’ll personally review what your team needs and recommend a next step.
            </p>
            <div className="space-y-6">
              {/* Standard Email Contact */}
              <div className="flex items-start p-6 bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all">
                <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-[#4f5fb0] mr-6 flex-shrink-0">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1 uppercase tracking-wider text-xs">Email Us</h4>
                  <a 
                    href="mailto:hello@nexaplexwebhub.com?subject=NexaPlex%20Contact%20Inquiry%20%7C%20General%20Discussion"
                    className="text-slate-600 font-medium hover:text-[#4f5fb0] transition-colors"
                  >
                    hello@nexaplexwebhub.com
                  </a>
                </div>
              </div>

              {/* Free 15-Minute Discovery Call Card */}
<div className="group relative">
  <div className="absolute -inset-1 bg-gradient-to-r from-[#4f5fb0] to-[#c850c0] rounded-[2rem] blur opacity-10 group-hover:opacity-25 transition duration-1000 group-hover:duration-200"></div>

  <div className="relative flex flex-col sm:flex-row items-center sm:items-start p-8 bg-white rounded-[2rem] border border-slate-100 shadow-xl transition-all duration-500 hover:scale-[1.02] transform-gpu">

    <div className="w-16 h-16 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl flex items-center justify-center text-[#4f5fb0] mb-6 sm:mb-0 sm:mr-8 flex-shrink-0 shadow-inner">
      <svg
        className="w-8 h-8"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.5}
          d="M8 7V3m8 4V3M5 11h14M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z"
        />
      </svg>
    </div>
<div className="flex-grow text-center sm:text-left">
    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3">
  <h4 className="font-black text-slate-900 uppercase tracking-widest text-[10px]">
    Free 15-Minute Discovery Call
  </h4>

  <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-purple-50 rounded-full border border-purple-100">
    <span className="w-1.5 h-1.5 bg-[#c850c0] rounded-full animate-pulse"></span>
    <span className="text-[8px] font-black text-[#7c3aed] uppercase tracking-wider">
      No Obligation
    </span>
  </div>
</div>

      <h3 className="text-2xl font-bold text-slate-900 mb-4">
       Let’s Discuss Your Microsoft 365 Needs
      </h3>

      <p className="text-slate-600 mb-8 font-medium leading-relaxed text-sm">
        Schedule a complimentary 15-minute call to discuss your SharePoint, Microsoft 365, intranet, workflow automation, Copilot, document management, or operational efficiency goals. We'll identify the best next step.
      </p>

      <a
        href="https://outlook.office.com/bookwithme/user/476d6b0ef7b1437393a63c08dd37e97f@nexaplexwebhub.com/meetingtype/gvU-45cccEux3i7eDDbA_g2?anonymous&ismsaljsauthenabled&ep=mLinkFromTile"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-[#4f5fb0] to-[#c850c0] text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.15em] shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group/btn w-full sm:w-auto"
      >
        <span>Book a Free Discovery Call</span>

        <svg
          className="w-4 h-4 transition-transform duration-300 group-hover/btn:translate-x-1.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M17 8l4 4m0 0l-4 4m4-4H3"
          />
        </svg>
      </a>
    </div>
  </div>
</div>
    {/* What We Can Help With Card */}
<div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-7">
<h4 className="text-xs font-black text-[#4f5fb0] uppercase tracking-[0.2em] mb-3">
  What We Can Help With
</h4>

  <p className="text-slate-600 text-sm font-medium leading-relaxed mb-5">
    Helping healthcare organizations and growing teams simplify everyday work:
  </p>

  <ul className="space-y-3 text-sm text-slate-700 font-medium">
    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>SharePoint intranet and employee portal design or redesign</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>SharePoint and Microsoft 365 migration planning and implementation</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>Microsoft 365 administration and day-to-day support</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>Automated approvals and intake with fewer email chains</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>Organized documents and clear access permissions</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>Ongoing intranet maintenance and content updates</span>
    </li>

    <li className="flex items-start gap-3">
      <span className="w-2 h-2 bg-[#4f5fb0] rounded-full mt-2 flex-shrink-0"></span>
      <span>Copilot readiness and process modernization</span>
    </li>
  </ul>

  <p className="text-xs text-slate-500 font-semibold mt-5 pt-5 border-t border-slate-100">
    Not sure where to begin? The free discovery call will help identify the best next step.
  </p>
</div>          
            </div>
          </div>

        <div className="w-full min-w-0 flex-1 self-start overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <section aria-labelledby="project-details" className="px-5 pt-5 pb-5 sm:px-8 sm:pt-8 sm:pb-6">
            <h2 id="project-details" className="scroll-mt-28 text-2xl font-bold text-slate-900">Project Inquiry Form</h2>
            <p className="mt-2 text-sm text-slate-600">{TEST_PREVIEW ? 'Test preview. These buttons fill in sample answers. Nothing is sent or booked.' : 'A few details will help me recommend the right next step for your team.'}</p>
            {TEST_PREVIEW && phase !== 'sent' && <div className="mb-6 mt-3 flex flex-wrap gap-2">
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('ready')}>Ready to start</button>
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('planning')}>Still planning</button>
              <button type="button" className="rounded-lg border border-slate-400 px-3 py-2 text-sm font-semibold" onClick={() => sample('support')}>Monthly support</button>
            </div>}
            {phase !== 'sent' && <form onSubmit={submit} className="mt-5">
              <fieldset disabled={phase === 'sending'} className="min-w-0">
              <div className="mb-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-slate-900">Name
                  <input required className={inputClass} name="name" autoComplete="name" placeholder="Your name" value={contact.name} maxLength={120} onChange={(e) => setContact({...contact, name: e.target.value})} />
                </label>
                <label className="text-sm font-bold text-slate-900">Work email
                  <input required type="email" className={inputClass} name="email" autoComplete="email" placeholder="you@company.com" value={contact.email} maxLength={200} onChange={(e) => setContact({...contact, email: e.target.value})} />
                </label>
                <label className="text-sm font-bold text-slate-900 sm:col-span-2">Company name <span className="font-normal text-slate-600">(optional)</span>
                  <input className={inputClass} name="company" autoComplete="organization" placeholder="Your company name" value={contact.company} maxLength={160} onChange={(e) => setContact({...contact, company: e.target.value})} />
                </label>
              </div>
              <div hidden><label>Leave this blank<input type="text" name="_honey" tabIndex={-1} autoComplete="off" /></label></div>
              {preselected && selected && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm">Selected package: <strong>{selected.packageName}</strong></p>}
              <PackageGuide inline onSelect={(id) => { const picked = (id || 'other') as Service; setService(picked); setBudget(picked === 'other' ? 'unknown' : ''); setResult(null); document.getElementById('project-service')?.focus(); }} />
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-bold text-slate-900">What do you need?
                  <select id="project-service" className={inputClass} required value={service} onChange={(e) => { const value = e.target.value as Service | ''; setService(value); setBudget(value === 'other' ? 'unknown' : ''); setResult(null); }}>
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
              <label className="mt-4 block text-sm font-bold text-slate-900">Anything else I should know? <span className="font-normal text-slate-600">(optional)</span><textarea name="projectDetails" className={inputClass} rows={3} maxLength={400} placeholder="For example: we need one place for policies across six offices." /></label>
              <p className="mt-4 text-sm text-slate-700" aria-live="polite">{selected?.price ?? 'Choose a service to see its starting price.'}</p>
              <button type="submit" className="mt-5 w-full rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-3 font-bold text-white transition-colors hover:from-[#4f5fb0] hover:to-[#c850c0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:opacity-60 sm:w-auto">{phase === 'sending' ? 'Sending…' : 'Submit project inquiry'}</button>
              <a href="mailto:hello@nexaplexwebhub.com?subject=Project%20inquiry%20%7C%20NexaPlex" onClick={emailInstead} className="mt-4 block w-fit text-sm font-semibold text-[#4f5fb0] underline underline-offset-4 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Email your inquiry instead</a>
              <p className="mt-3 text-xs text-slate-600">Please don’t include passwords or confidential information.</p>
              </fieldset>
              {phase === 'sending' && <p role="status" className="mt-4 text-sm text-slate-600">Thank you for sharing your project details. We’re sending your inquiry now.</p>}
              {phase === 'error' && <p role="alert" className="mt-4 text-sm text-slate-700">Your inquiry may still come through. Please don’t submit it again. If your request is time-sensitive, email <a className="underline" href="mailto:hello@nexaplexwebhub.com">hello@nexaplexwebhub.com</a>.</p>}
            </form>}
            <div aria-live="polite">
            {result && <section className="mt-6 rounded-xl border-l-4 border-amber-500 bg-slate-50 p-4"><p className="mb-2 text-sm font-semibold text-slate-700">Thank you for submitting your project inquiry.</p>
              <p className="mb-3 text-sm text-slate-700">Shital Parikh, Founder &amp; Lead Microsoft 365 Consultant, will review your inquiry and get back to you.</p>
              {TEST_PREVIEW && <p className="mb-3 text-xs text-slate-600">Test preview only. Nothing was sent.</p>}
              <h3 className="font-bold text-slate-900">{result.title}</h3><p className="mt-2 text-slate-700">{result.detail}</p>
              {result.title.includes('15-minute fit call') && <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-700">Book a free 15-minute discovery call</a>}
              {TEST_PREVIEW && <button type="button" className="ml-3 mt-3 text-sm font-semibold underline" onClick={() => { setResult(null); setPhase('idle'); }}>Try another sample</button>}
            </section>}
            </div>
          </section>
        </div>
        </div>

        {/* Compact, Perfectly Centered "Letterbox" Service Commitment Seal */}
        <div className="max-w-[700px] mx-auto">
          <div className="bg-[#050a1a] rounded-2xl px-10 py-8 border border-[#4f5fb0]/20 shadow-2xl relative overflow-hidden text-center">
            {/* Subtle background gradient effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none"></div>
            
            <div className="relative z-10 flex flex-col items-center">
              {/* Header Label - BOLD CAPITALIZED WHITE */}
              <h4 className="text-[10px] md:text-[11px] font-black text-white uppercase tracking-[0.5em] mb-4 leading-none">
                SERVICE COMMITMENT
              </h4>
              
              {/* Body Text - PURE WHITE MAXIMUM CONTRAST */}
              <p className="text-white text-sm md:text-base font-medium leading-relaxed antialiased">
               All audit details and tenant architecture reviews are handled under strict fiduciary standards and will never be shared. Every engagement is focused on technical ROI, operational clarity, and platform scalability.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default ContactPage;
