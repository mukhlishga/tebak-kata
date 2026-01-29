import i18n from './i18n';

export function getTodayJakartaDateRaw(): Date {
  const now = new Date();
  return new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' }));
}

export function getTodayJakartaDateInYyyyDashMmDashDd(): string {
  const now = new Date();
  const jakartaFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return jakartaFormatter.format(now);
}

export function getJakartaDateInYyyyDashMmDashDd(date: Date): string {
  const jakartaFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return jakartaFormatter.format(date);
}

export function getTodayJakartaDateWithMonthAsText(): string {
  const now = new Date();
  return now.toLocaleDateString(i18n.language === 'id' ? 'id-ID' : 'en-US', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getJakartaShortDate(date: string): string {
  return new Date(date).toLocaleDateString(
    i18n.language === 'id' ? 'id-ID' : 'en-US',
    {
      timeZone: 'Asia/Jakarta',
      month: 'short',
      day: 'numeric',
    }
  );
}

export function getJakartaShortDateWithYear(date: string): string {
  return new Date(date).toLocaleDateString(
    i18n.language === 'id' ? 'id-ID' : 'en-US',
    {
      timeZone: 'Asia/Jakarta',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }
  );
}
