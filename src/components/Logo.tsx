/**
 * DHiS identity marks.
 *
 * The wordmark and the "D" monogram are vector traces of the official DHiS
 * artwork, so they stay crisp at any size and need no image files. The navy
 * strokes use `currentColor`, which lets the same component sit on a light or
 * a dark surface; the azure accent is fixed brand colour.
 */
import { BRAND } from '@/lib/brand';

const WORDMARK_VB = '0 0 249.1 100';
const MARK_VB = '0 0 82.1 100';

const NAVY_D =
  'M213.8 99.6C204.6 98.2 195.8 93.3 190.4 86.4L188.4 83.8L189.2 82.9C189.7 82.4 192.7 79.6 195.9 76.8L201.8 71.6L204.9 74.7C212.5 82.1 220.8 83.3 226.2 77.8C229.9 74.2 229.5 68.9 225.2 65.2C223.2 63.4 220.7 62.2 214.0 59.7C202.2 55.4 196.6 51.2 193.3 44.4C190.6 39.0 189.8 33.5 190.6 27.2C192.0 16.6 196.8 9.5 205.4 5.2C210.5 2.7 212.7 2.2 218.8 2.0C226.5 1.7 232.1 3.1 238.6 6.9C241.6 8.7 247.4 13.4 247.4 14.2C247.4 14.4 244.5 17.6 241.1 21.2L234.8 27.7L232.5 25.6C231.2 24.5 228.9 22.9 227.4 22.2C224.7 20.9 224.4 20.8 220.8 20.8C216.6 20.8 215.0 21.3 212.7 23.7C210.2 26.2 209.4 30.4 210.8 33.5C212.2 36.7 215.5 38.7 223.8 41.7C236.2 46.3 242.5 51.0 246.3 58.6C248.3 62.7 249.0 66.0 249.1 71.0C249.1 85.7 238.7 97.2 223.4 99.5C219.7 100.0 217.0 100.1 213.8 99.6ZM0.0 50.9L0.0 3.7L18.1 3.8C35.8 4.0 36.2 4.0 40.4 5.0C50.5 7.2 58.1 11.3 64.5 17.9C70.7 24.3 75.0 32.9 76.6 41.9C77.3 46.5 77.3 54.6 76.6 59.2C73.8 75.5 63.1 89.0 48.5 94.7C40.9 97.7 39.7 97.8 18.6 98.0L0.0 98.2L0.0 50.9ZM135.2 50.9L135.2 3.7L145.5 3.7L155.8 3.7L155.8 50.9L155.8 98.1L145.5 98.1L135.2 98.1L135.2 50.9ZM163.7 70.6L163.7 43.0L171.4 35.3C175.7 31.0 180.3 26.6 181.6 25.5L183.9 23.5L183.9 60.8L183.9 98.1L173.8 98.1L163.7 98.1L163.7 70.6ZM31.1 78.6C44.6 77.2 53.6 69.6 56.2 57.5C56.9 54.0 56.8 46.8 55.8 43.3C53.9 36.0 49.7 30.5 43.4 27.4C39.0 25.2 33.4 24.0 27.9 24.0C25.7 24.0 26.5 24.6 14.2 13.5C10.5 10.2 10.7 10.4 16.9 18.2L21.7 24.0L21.7 51.2C21.7 66.2 21.7 78.6 21.7 78.7C21.7 79.1 26.9 79.1 31.1 78.6ZM111.0 58.2C111.5 58.1 112.4 58.1 113.0 58.2C113.6 58.2 113.1 58.3 112.0 58.3C110.9 58.3 110.4 58.2 111.0 58.2ZM118.6 58.2C119.5 58.1 120.9 58.1 121.6 58.2C122.4 58.2 121.7 58.3 120.0 58.3C118.4 58.3 117.8 58.2 118.6 58.2Z';
const AZURE_D =
  'M84.7 51.0L84.8 3.9L94.9 3.8L104.9 3.7L104.9 21.3L104.9 39.0L120.0 39.0L135.2 39.0L135.2 48.6L135.2 58.3L124.3 58.2C118.2 58.2 111.4 58.2 109.1 58.3L104.9 58.5L104.9 78.3L104.9 98.1L94.8 98.1L84.6 98.1L84.7 51.0ZM21.6 78.7C21.5 78.6 22.6 78.5 24.1 78.6C28.7 78.7 29.2 78.9 25.4 79.0C23.4 79.0 21.7 78.9 21.6 78.7ZM56.7 51.1C56.7 50.1 56.7 49.7 56.8 50.3C56.9 50.9 56.9 51.7 56.8 52.2C56.7 52.6 56.7 52.2 56.7 51.1ZM77.3 50.7C77.3 49.7 77.3 49.3 77.4 49.9C77.5 50.5 77.5 51.3 77.4 51.8C77.3 52.2 77.3 51.8 77.3 50.7ZM169.2 22.3C164.5 20.6 161.8 16.9 161.7 11.8C161.6 3.0 170.2 -2.3 178.2 1.5C180.2 2.5 182.6 5.2 183.3 7.4C184.0 9.4 184.1 14.6 183.5 14.6C183.3 14.6 183.2 14.8 183.3 15.0C183.7 15.6 181.9 18.7 180.2 20.2C179.3 21.0 178.4 21.6 178.2 21.5C178.1 21.4 177.9 21.5 177.9 21.7C177.9 21.9 177.8 22.1 177.6 22.0C177.5 22.0 176.9 22.2 176.3 22.4C174.9 23.0 170.9 22.9 169.2 22.3ZM218.8 1.6C219.4 1.5 220.3 1.5 220.9 1.6C221.4 1.7 221.0 1.8 219.9 1.8C218.7 1.8 218.3 1.7 218.8 1.6Z';
const MARK_D =
  'M0.0 50.0L0.0 -0.1L19.1 0.1C37.9 0.3 38.4 0.3 42.9 1.3C53.5 3.6 61.5 8.0 68.3 14.9C74.9 21.8 79.5 30.9 81.1 40.4C81.9 45.3 81.9 53.9 81.1 58.8C78.2 76.0 66.8 90.4 51.4 96.4C43.3 99.6 42.0 99.7 19.7 99.9L0.0 100.1L0.0 50.0ZM32.9 79.4C47.3 77.9 56.8 69.8 59.6 56.9C60.3 53.2 60.1 45.6 59.2 41.9C57.2 34.2 52.6 28.4 46.0 25.1C41.3 22.7 35.4 21.4 29.5 21.4C27.3 21.4 28.1 22.1 15.0 10.3C11.1 6.8 11.3 7.1 18.0 15.3L23.0 21.5L23.0 50.3C23.0 66.2 23.0 79.3 23.0 79.5C23.0 79.9 28.5 79.8 32.9 79.4Z';

const HEIGHTS = { xs: 'h-4', sm: 'h-5', md: 'h-6', lg: 'h-8', xl: 'h-10' } as const;
type Size = keyof typeof HEIGHTS;

/** Square "D" monogram — collapsed sidebar, favicons, tight spaces. */
export function LogoMark({ size = 'md', className = '' }: { size?: Size; className?: string }) {
  return (
    <svg
      viewBox={MARK_VB}
      className={`${HEIGHTS[size]} w-auto ${className}`}
      role="img"
      aria-label={`${BRAND.vendorShort} monogram`}
    >
      <path d={MARK_D} fill="currentColor" />
    </svg>
  );
}

/** Full DHiS wordmark. */
export function LogoWordmark({ size = 'md', className = '' }: { size?: Size; className?: string }) {
  return (
    <svg
      viewBox={WORDMARK_VB}
      className={`${HEIGHTS[size]} w-auto ${className}`}
      role="img"
      aria-label={BRAND.vendor}
    >
      <path d={NAVY_D} fill="currentColor" />
      <path d={AZURE_D} fill={BRAND.colors.azure} />
    </svg>
  );
}

/** Wordmark + product lockup used in the shell, the sign-in screen and settings. */
export function Logo({
  size = 'md',
  tone = 'auto',
  showProduct = true,
  className = '',
}: {
  size?: Size;
  tone?: 'auto' | 'onDark';
  showProduct?: boolean;
  className?: string;
}) {
  const ink = tone === 'onDark' ? 'text-white' : 'text-ink-900 dark:text-white';
  const divider = tone === 'onDark' ? 'bg-white/25' : 'bg-ink-200 dark:bg-white/20';
  const label = tone === 'onDark' ? 'text-white/70' : 'text-ink-500 dark:text-ink-300';
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <LogoWordmark size={size} className={ink} />
      {showProduct && (
        <>
          <span className={`h-6 w-px shrink-0 ${divider}`} aria-hidden />
          <span className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${label}`}>
            {BRAND.product}
          </span>
        </>
      )}
    </span>
  );
}
