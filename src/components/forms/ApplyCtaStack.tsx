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

export const ApplyCtaStack = ({
  primaryClassName,
  primaryLabel = 'Apply Now (Short Form)',
  compact = false,
  className,
  onNavigate,
}: ApplyCtaStackProps) => {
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
      <FullApplicationFormLink compact={compact} onClick={onNavigate} />
    </div>
  );
};
