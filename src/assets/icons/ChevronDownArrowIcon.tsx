export function ChevronDownArrowIcon({
  isOpen = false,
  className = '',
}: {
  size?: number;
  isOpen?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''} ${className}`}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 9l-7 7-7-7"
      />
    </svg>
  );
}
