import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { getAssetPath } from '@/utils/Helpers';

export const FULL_APPLICATION_FORM_PATH = '/forms/aagt-loan-application-form.pdf';

const oliveButtonClass =
  'inline-flex w-full items-center justify-center px-8 py-4 text-lg font-medium text-center text-white bg-[#556B2F] hover:bg-[#455826] rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2';

type FullApplicationFormLinkProps = {
  compact?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
};

export const FullApplicationFormLink = ({
  compact = false,
  className,
  children,
  onClick,
}: FullApplicationFormLinkProps) => {
  return (
    <a
      href={getAssetPath(FULL_APPLICATION_FORM_PATH)}
      target="_blank"
      rel="noopener"
      className={cn(oliveButtonClass, compact && 'px-4 py-2.5 text-sm sm:text-base', className)}
      onClick={onClick}
    >
      {children ?? 'Apply Now (Long Form Application)'}
      <ArrowRight
        className={cn('ml-2 flex-shrink-0', compact ? 'h-4 w-4' : 'h-5 w-5')}
        aria-hidden="true"
      />
    </a>
  );
};
