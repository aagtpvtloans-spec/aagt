import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils/cn';
import { FullApplicationFormLink } from './FullApplicationFormLink';

type ApplyCtaStackProps = {
  primaryClassName: string;
  primaryLabel?: string;
  compact?: boolean;
  className?: string;
  onNavigate?: () => void;
};

const matchingSizeClass = (className: string) =>
  className
    .split(/\s+/)
    .filter((token) =>
      /^(?:(?:sm|md|lg|xl):)?(?:text-(?:xs|sm|base|lg|xl|2xl|3xl)|font-(?:normal|medium|semibold|bold)|p[xytrbl]?-(?:\d+(?:\.\d+)?|\[[^\]]+\])|rounded(?:-(?:none|sm|md|lg|xl|2xl|3xl|full))?)$/.test(
        token
      )
    )
    .join(' ');

export const ApplyCtaStack = ({
  primaryClassName,
  primaryLabel = 'Apply Now (Short Form)',
  compact = false,
  className,
  onNavigate,
}: ApplyCtaStackProps) => {
  const sizeClassName = matchingSizeClass(primaryClassName);

  return (
    <div
      className={cn(
        'inline-flex w-full max-w-md flex-col gap-2 sm:w-auto sm:min-w-[20rem]',
        className
      )}
    >
      <Link
        href="/apply"
        className={cn(
          'inline-flex w-full items-center justify-center text-center',
          primaryClassName
        )}
        onClick={onNavigate}
      >
        {primaryLabel}
        <ArrowRight
          className={cn('ml-2 flex-shrink-0', compact ? 'h-4 w-4' : 'h-5 w-5')}
          aria-hidden="true"
        />
      </Link>
      <FullApplicationFormLink compact={compact} className={sizeClassName} onClick={onNavigate} />
    </div>
  );
};
