import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { routeToPath, type Route } from '@/lib/router';

interface AppLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Route;
  blogSlug?: string;
  navigate: (route: Route, blogSlug?: string) => void;
  children: ReactNode;
}

export function AppLink({
  to,
  blogSlug,
  navigate,
  onClick,
  children,
  ...rest
}: AppLinkProps) {
  const href = routeToPath(to, blogSlug);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    event.preventDefault();
    navigate(to, blogSlug);
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
