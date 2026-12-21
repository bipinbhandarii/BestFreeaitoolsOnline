import { ArrowRight } from 'lucide-react';
import type { ToolDefinition } from '../data/toolsCatalog';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
  onNavigate: (path: string) => void;
}

export function ToolCard({ tool, onNavigate }: ToolCardProps) {
  return (
    <a
      href={tool.path}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(tool.path);
      }}
      className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-all duration-150 hover:border-blue-500/70 hover:shadow-md"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/10 to-violet-600/10 text-blue-600 dark:from-blue-500/20 dark:to-violet-500/20 dark:text-blue-400">
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {tool.categoryLabel}
          </span>
        </div>
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.shortDescription}
        </p>
      </div>
      <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400">
        <span>Open Tool</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
      </div>
    </a>
  );
}
