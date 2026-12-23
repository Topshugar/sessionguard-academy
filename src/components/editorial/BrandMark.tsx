interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-6 h-6' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 5H7C5.89543 5 5 5.89543 5 7V21"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="square"
      />
      <path
        d="M18 27H25C26.1046 27 27 26.1046 27 25V11"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="square"
      />
      <rect x="12.5" y="12.5" width="7" height="7" rx="1.5" fill="currentColor" />
    </svg>
  );
}
