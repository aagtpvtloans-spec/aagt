import { AppConfig } from '@/utils/AppConfig';

export const FullApplicationFormNote = () => {
  return (
    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
      Prefer to submit a full application? Download the form, complete it in the free{' '}
      <a
        href="https://get.adobe.com/reader/"
        target="_blank"
        rel="noopener"
        className="font-semibold text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 rounded-sm"
      >
        Adobe Acrobat Reader
      </a>{' '}
      app (so you can move between fields and sign), then email it to{' '}
      <a
        href={`mailto:${AppConfig.email}`}
        className="font-semibold text-primary-700 hover:underline focus:outline-none focus:ring-2 focus:ring-teal-700 focus:ring-offset-2 rounded-sm"
      >
        {AppConfig.email}
      </a>
      .
    </p>
  );
};
