import type { MouseEvent } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { useCinematicNavigation } from './CinematicNavigationProvider';

export type CinematicLinkProps = LinkProps;

/**
 * Drop-in replacement for React Router's `Link` that triggers character-led
 * storefront transitions on plain left-clicks while preserving native browser
 * behavior for modifier keys, external targets, and keyboard navigation.
 */
export function CinematicLink({
  to,
  onClick,
  target,
  ...rest
}: CinematicLinkProps) {
  const { navigateWithTransition } = useCinematicNavigation();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      target === '_blank' ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    if (typeof to === 'string') {
      event.preventDefault();
      navigateWithTransition(to);
    }
  };

  return <Link to={to} target={target} onClick={handleClick} {...rest} />;
}
