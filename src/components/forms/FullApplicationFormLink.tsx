import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';
import { getAssetPath } from '@/utils/Helpers';

export const FULL_APPLICATION_FORM_PATH = '/forms/aagt-loan-application-form.pdf';

const variantClasses = {
  secondary:
    'inline-flex items-center justify-center px-8 py-4 text-lg font-medium text-primary-700 bg-white border-2 border-primary-700 hover:bg-primary-50 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2',
  secondaryCompact:
    'inline-flex items-center justify-center px-6 py-3 text-base font-medium text-primary-700 bg-white border-2 border-primary-700 hover:bg-primary-50 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2',
  onDark:
    'inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-lg text-white border-2 border-white hover:bg-white hover:text-primary-700 focus:outline-none focus:ring-4 focus:ring-white/50 transition-all duration-200',
  onDarkCompact:
    'inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-lg text-white border-2 border-white hover:bg-white hover:text-primary-900 transition-colors focus:outline-none focus:ring-4 focus:ring-white/50',
  menu: 'block w-full bg-white text-primary-900 text-center py-4 px-6 rounded-xl text-lg font-bold border-2 border-primary-900 hover:bg-primary-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2',
  footer:
    'inline-flex items-center justify-center px-6 py-3 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-primary-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-gray-900',
  faq: 'flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2',
} as const;

export type FullApplicationFormLinkVariant = keyof typeof variantClasses;

type FullApplicationFormLinkProps = {
  variant?: FullApplicationFormLinkVariant;
  compactLabel?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: () => void;
};

export const FullApplicationFormLink = ({
  variant = 'secondary',
  compactLabel = false,
  className,
  children,
  onClick,
}: FullApplicationFormLinkProps) => {
  const label =
    children ??
    (compactLabel ? 'Full Application Form (PDF)' : 'Apply Now – Full Application Form');

  return (
    <a
      href={getAssetPath(FULL_APPLICATION_FORM_PATH)}
      target="_blank"
      rel="noopener"
      className={cn(variantClasses[variant], className)}
      onClick={onClick}
    >
      {label}
    </a>
  );
};
