/** Rukuru symbol (same mark as the workspace app and the favicon). Uses currentColor. */
export function RukuruMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 92.33 92.51" className={className} fill="currentColor" aria-hidden focusable="false">
      <path d="M46.1606 0.430925C46.1606 0.194515 45.9694 0 45.7305 0H31.7085C31.595 0 31.4875 0.044892 31.4069 0.12569L0.12547 31.4695C0.0448326 31.5503 3.45278e-05 31.661 3.45278e-05 31.7747V64.0162C-0.00295205 64.2526 0.188187 64.4471 0.427113 64.4471H27.5751C27.811 64.4471 28.0052 64.2556 28.0052 64.0162V46.2556C28.0052 41.2311 30.039 36.6824 33.3272 33.3907C36.5617 30.1498 41.0087 28.1268 45.9276 28.064C45.9276 28.064 45.9545 28.064 45.9694 28.064C46.0769 28.052 46.1606 27.9622 46.1606 27.8485V0.42793V0.430925Z" />
      <path d="M91.9036 28.0703H64.7526C64.5167 28.0703 64.3226 28.2618 64.3226 28.4982V46.2559C64.3226 56.233 56.3066 64.3338 46.3762 64.4475H46.3673C46.2508 64.4505 46.1582 64.5463 46.1582 64.663V92.0805C46.1582 92.317 46.3493 92.5115 46.5883 92.5115H60.6162C60.7297 92.5115 60.8402 92.4666 60.9208 92.3858L92.2022 61.045C92.2829 60.9642 92.3277 60.8565 92.3277 60.7428V28.5012C92.3307 28.2648 92.1395 28.0703 91.9036 28.0703Z" />
    </svg>
  )
}

/** Symbol + RUKURU wordmark, sized by the parent's font size. */
export function RukuruLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.45em] ${className}`}>
      <RukuruMark className="h-[1.05em] w-[1.05em] shrink-0" />
      <span>Rukuru</span>
    </span>
  )
}
