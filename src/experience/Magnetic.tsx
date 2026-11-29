import { motionTokens } from './motionTokens';
import type { ButtonHTMLAttributes, PointerEvent, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { useExperience } from './context';
import type { CursorState } from './Cursor';

type Magnetic = { cursor?: CursorState; arrow?: boolean; children?: ReactNode };

function useMagnetic() {
  const { pointer, reduced } = useExperience();
  return {
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!pointer || reduced || event.pointerType === 'touch') return;
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mag-x', `${(event.clientX - rect.left - rect.width / 2) * motionTokens.magneticX}px`);
      target.style.setProperty('--mag-y', `${(event.clientY - rect.top - rect.height / 2) * motionTokens.magneticY}px`);
    },
    onPointerLeave(event: PointerEvent<HTMLElement>) {
      event.currentTarget.style.removeProperty('--mag-x');
      event.currentTarget.style.removeProperty('--mag-y');
    },
  };
}

function Content({ children, arrow }: Magnetic) {
  return <span className="magnetic-inner"><span>{children}</span>{arrow && <span aria-hidden="true">↗</span>}</span>;
}

export function MagneticButton({ cursor = 'VIEW', arrow, children, className = '', ...props }: Magnetic & ButtonHTMLAttributes<HTMLButtonElement>) {
  const magnetic = useMagnetic();
  return <button type="button" {...props} {...magnetic} className={`magnetic ${className}`} data-cursor={cursor}><Content arrow={arrow}>{children}</Content></button>;
}

export function MagneticLink({ cursor = 'VIEW', arrow, children, className = '', ...props }: Magnetic & LinkProps) {
  const magnetic = useMagnetic();
  return <Link {...props} {...magnetic} className={`magnetic ${className}`} data-cursor={cursor}><Content arrow={arrow}>{children}</Content></Link>;
}
