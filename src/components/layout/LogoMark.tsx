interface LogoMarkProps {
  className?: string;
}

/**
 * Minimalist geometric brand mark: flat emerald-teal frame containing a
 * clean upright power/uptime bar paired with a crisp signal arc.
 */
export function LogoMark({ className = 'h-8 w-8' }: LogoMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="9" fill="#0b7b69" />
      <rect x="8.5" y="10.5" width="4.5" height="15" rx="1.5" fill="#ffffff" />
      <path
        d="M17.5 11.5C22.47 11.5 26.5 15.53 26.5 20.5"
        stroke="#9ef0e1"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M17.5 17C19.99 17 22 19.01 22 21.5"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="17.5" cy="23.5" r="2.2" fill="#9ef0e1" />
    </svg>
  );
}
