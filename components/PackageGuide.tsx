import React from 'react';
import { Link } from 'react-router-dom';

const guideChoices = [
  { id: 'employee-portal', label: 'Give staff one place to find updates and resources', name: 'Employee Portal Launch', price: 'From $8,500', detail: 'A SharePoint intranet for news, policies, and staff resources.' },
  { id: 'workflow-automation', label: 'Stop chasing approvals and requests by email', name: 'Workflow Automation Starter', price: 'From $2,500', detail: 'Automate a repeatable approval, request, or tracking process.' },
  { id: 'document-management', label: 'Organize files and control who can access them', name: 'Document Management Foundation', price: 'From $4,500', detail: 'Make important files easier to find, with clear access and ownership.' },
  { id: 'microsoft-365-support', label: 'Get ongoing help with Microsoft 365', name: 'Monthly Microsoft 365 Support', price: '$750/month for up to 5 hours, or $1,250/month for up to 10 hours', detail: 'Get help with everyday administration, SharePoint updates, and existing workflows. New builds and migrations are quoted separately.' },
  { id: '', label: 'I’m not sure or it’s something else', name: 'Tell me what you want to accomplish', price: '', detail: 'Start with a short project inquiry. You don’t need to know which Microsoft tool to use.' },
] as const;
const PackageGuide: React.FC<{ inline?: boolean; onSelect?: (id: string) => void }> = ({ inline = false, onSelect }) => {
  const detailsRef = React.useRef<HTMLDetailsElement>(null);
  const [choice, setChoice] = React.useState<number | null>(null);
  const answer = choice === null ? null : guideChoices[choice];
  return (
    <aside className={inline ? "mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4" : "relative z-10 bg-slate-50 px-4 pb-10 pt-2 sm:px-6"} aria-label="Service guide">
      <details ref={detailsRef} className={inline ? "py-4" : "mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm"}>
        <summary className="cursor-pointer rounded font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600">{inline ? 'Help me choose' : 'Not sure what you need? Help me choose'}{inline && <span className="ml-4 mt-1 block text-sm font-normal text-slate-700">Not sure which service fits? Answer one quick question.</span>}</summary>
        <p className="mb-3 mt-4 text-sm text-slate-700">Pick the closest match for your team.</p>
        <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Choose your goal">
          {guideChoices.map((entry, index) => <button type="button" key={entry.label} aria-pressed={choice === index}
            className={`rounded-lg border px-3 py-2 text-left text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${choice === index ? 'border-amber-600 bg-amber-50 text-slate-900' : 'border-slate-300 text-slate-800 hover:bg-slate-50'}`}
            onClick={() => setChoice(index)}>{entry.label}</button>)}
        </div>
        <div aria-live="polite">
          {answer && <section className="mt-4 rounded-lg border-l-4 border-amber-500 bg-slate-50 p-4">
            <h2 className="text-lg font-bold text-slate-900">{answer.name}</h2>
            {answer.price && <p className="mt-1 font-semibold text-slate-800">{answer.price}</p>}
            <p className="mt-2 text-sm text-slate-700">{answer.detail}</p>
            {onSelect ? <button type="button" className="mt-3 inline-flex rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white" onClick={() => { if (detailsRef.current) detailsRef.current.open = false; onSelect(answer.id); }}>Use this service</button> : <Link className="mt-3 inline-flex rounded-lg bg-slate-900 px-3 py-2 text-sm font-bold text-white" to={answer.id ? { pathname: '/contact', search: '?package=' + answer.id } : '/contact'}
              onClick={() => window.setTimeout(() => window.scrollTo(0, 0), 0)}>{answer.id ? 'Start a project inquiry' : 'Tell me about your project'}</Link>}
          </section>}
        </div>
        <p className="mt-4 text-xs text-slate-600">Test guide. It doesn’t ask for or store contact details.</p>
      </details>
    </aside>
  );
};
export default PackageGuide;
