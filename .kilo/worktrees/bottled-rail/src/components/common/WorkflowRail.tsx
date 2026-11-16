import { Link } from 'react-router-dom';
import { Radar, ScanLine, BrainCircuit, ListOrdered, Wrench, BadgeCheck, FileText } from 'lucide-react';
import { cn } from '@/utils/cn';

export type WorkflowStage = 'discover' | 'scan' | 'analyze' | 'prioritize' | 'remediate' | 'verify' | 'report';

export const WORKFLOW: { id: WorkflowStage; label: string; to: string; icon: JSX.Element }[] = [
  { id: 'discover', label: 'Discover', to: '/targets', icon: <Radar className="h-3.5 w-3.5" /> },
  { id: 'scan', label: 'Scan', to: '/scans', icon: <ScanLine className="h-3.5 w-3.5" /> },
  { id: 'analyze', label: 'Analyze', to: '/ai', icon: <BrainCircuit className="h-3.5 w-3.5" /> },
  { id: 'prioritize', label: 'Prioritize', to: '/vulnerabilities', icon: <ListOrdered className="h-3.5 w-3.5" /> },
  { id: 'remediate', label: 'Remediate', to: '/remediation', icon: <Wrench className="h-3.5 w-3.5" /> },
  { id: 'verify', label: 'Verify', to: '/verification', icon: <BadgeCheck className="h-3.5 w-3.5" /> },
  { id: 'report', label: 'Report', to: '/reports', icon: <FileText className="h-3.5 w-3.5" /> },
];

/**
 * The product's spine, rendered as a thin rail. It appears once per screen at
 * most and marks where the current screen sits in the loop — enough to orient,
 * not enough to become wallpaper.
 */
export function WorkflowRail({ active, className }: { active: WorkflowStage; className?: string }): JSX.Element {
  const activeIndex = WORKFLOW.findIndex((s) => s.id === active);

  return (
    <nav aria-label="Security workflow" className={cn('flex items-center gap-0.5 overflow-x-auto scrollbar-none', className)}>
      {WORKFLOW.map((stage, i) => {
        const isActive = stage.id === active;
        const isDone = i < activeIndex;
        return (
          <div key={stage.id} className="flex shrink-0 items-center">
            <Link
              to={stage.to}
              data-cursor="action"
              className={cn(
                'inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium transition-colors duration-150',
                isActive
                  ? 'bg-accent/12 text-accent ring-1 ring-inset ring-accent/25'
                  : isDone
                    ? 'text-ink-muted hover:bg-white/[0.05]'
                    : 'text-ink-dim hover:bg-white/[0.04] hover:text-ink-faint',
              )}
            >
              {stage.icon}
              {stage.label}
            </Link>
            {i < WORKFLOW.length - 1 ? (
              <span className={cn('mx-0.5 h-px w-3 shrink-0', i < activeIndex ? 'bg-accent/35' : 'bg-hairline/60')} />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}
