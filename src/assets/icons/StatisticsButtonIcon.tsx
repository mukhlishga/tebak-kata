export function StatisticsButtonIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="8" width="4" height="13" />
      <rect x="10" y="2" width="4" height="19" />
      <rect x="17" y="12" width="4" height="9" />
    </svg>
  );
}
