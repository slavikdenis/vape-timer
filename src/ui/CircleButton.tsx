import type { ComponentProps } from 'react';

export const CircleButton = ({ className = '', ...props }: ComponentProps<'button'>) => (
  <button
    type="button"
    className={`inline-flex shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-white transition-colors duration-300 outline-none hover:border-white focus-visible:border-white ${className}`}
    {...props}
  />
);
