import type { ComponentProps } from 'react';
export function Button({ className = '', ...props }: ComponentProps<'button'>) {
  return <button type="button" className={`veil-button min-h-[48px] px-[32px] py-[12px] rounded-full text-[18px] motion-safe:active:scale-[0.98] disabled:cursor-not-allowed ${className}`} {...props} />;
}
