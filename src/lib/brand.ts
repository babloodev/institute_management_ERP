/**
 * DHiS brand tokens — colours sampled from the official DHiS wordmark.
 * DigiHelp IT Services (DHiS) — powered by DHIS Web LLP.
 * Change these values (and the paths in components/Logo.tsx) to re-skin the product.
 */
export const BRAND = {
  vendor: 'DigiHelp IT Services',
  vendorShort: 'DHiS',
  vendorLegal: 'DHIS Web LLP',
  vendorSite: 'digihelpitservices.com',
  vendorLocation: 'City Center, Sector 4, Bokaro Steel City, Jharkhand 827004',
  product: 'EduCloud',
  productFull: 'DHiS EduCloud',
  tagline: 'Enterprise ERP for education institutes',
  edition: 'Enterprise Edition',
  version: '1.0.0',
  copyrightFrom: 2026,
  /** The wordmark and monogram are inline vectors in components/Logo.tsx. */
  icon: '/icon.svg',
  colors: {
    navy: '#002045',
    azure: '#24A4EA',
  },
} as const;

export const COPYRIGHT = `© ${BRAND.copyrightFrom} ${BRAND.vendor}`;
