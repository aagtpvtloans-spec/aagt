import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export const FULL_APPLICATION_FORM_PATH = '/forms/aagt-loan-application-form.pdf';
export const LONG_FORM_APPLICATION_PATH = '/apply/long-form';

const oliveButtonClass =
  'inline-flex w-full items-center justify-center text-center text-white bg-[#556B2F] hover:bg-[#455826] shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2';

const defaultSizeClass = 'px-8 py-4 text-lg font-medium rounded-lg';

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
    <Link
      href={LONG_FORM_APPLICATION_PATH}
      className={cn(oliveButtonClass, defaultSizeClass, className)}
      onClick={onClick}
    >
      {children ?? 'Apply Now (Long Form Application)'}
      <ArrowRight
        className={cn('ml-2 flex-shrink-0', compact ? 'h-4 w-4' : 'h-5 w-5')}
        aria-hidden="true"
      />
    </Link>
  );
};
