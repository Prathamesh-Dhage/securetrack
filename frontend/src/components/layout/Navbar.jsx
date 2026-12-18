import { Menu, Shield, UserCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const PAGE_TITLES = {
  '/': { title: 'Security Overview Dashboard', subtitle: 'Real-time vulnerability & incident posture' },
  '/vulnerabilities': { title: 'Vulnerability Management', subtitle: 'Track, triage, and remediate weaknesses' },
  '/incidents': { title: 'Incident Response', subtitle: 'Investigate, contain, and resolve security incidents' },
  '/risk-assessment': { title: 'Risk Assessment Calculator', subtitle: 'Likelihood × Impact scoring matrix' },
  '/analytics': { title: 'Security Analytics', subtitle: 'Severity distribution & incident resolution trends' },
  '/activity-logs': { title: 'Activity Audit Logs', subtitle: 'Immutable trail of user and system actions' },
};

export default function Navbar({ onOpenSidebar }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const meta = PAGE_TITLES[pathname] || {
    title: 'SecureTrack Console',
    subtitle: 'Enterprise Cybersecurity Management',
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/90 bg-navy-950/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-800 bg-navy-900 p-2 text-slate-300 transition hover:border-cyan-500/40 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-base font-semibold text-slate-100 sm:text-lg">{meta.title}</h1>
          <p className="hidden text-xs text-slate-400 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-cyan-500/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300 md:flex">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>SOC Monitoring Active</span>
        </div>

        {user && (
          <div className="flex items-center gap-2 rounded-full border border-slate-700/80 bg-navy-900 px-3 py-1 text-xs">
            <UserCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span className="font-semibold text-slate-100">{user.name}</span>
            <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
              {user.role}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
