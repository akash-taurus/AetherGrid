import React from 'react';

interface TactileButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'subtle' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const TactileButton: React.FC<TactileButtonProps> = ({
  variant = 'primary',
  size = 'lg',
  children,
  icon,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 rounded font-bold',
    md: 'px-5 py-2.5 text-sm gap-2 rounded-md font-bold',
    lg: 'px-7 py-3.5 text-base gap-2.5 rounded-lg font-black',
    xl: 'px-9 py-4.5 text-lg gap-3 rounded-lg font-black',
  };

  const variantStyles = {
    primary:
      'bg-stone-900 hover:bg-stone-800 text-white shadow-2xs hover:shadow-xs border border-stone-900 dark:bg-white dark:hover:bg-stone-200 dark:text-stone-950 dark:border-white',
    secondary:
      'bg-white hover:bg-stone-50 text-stone-900 border border-stone-300 shadow-2xs hover:border-stone-400 dark:bg-[#18181b] dark:hover:bg-[#27272a] dark:text-white dark:border-stone-700',
    accent:
      'bg-stone-800 hover:bg-stone-700 text-white shadow-2xs dark:bg-stone-200 dark:hover:bg-stone-300 dark:text-stone-900',
    subtle:
      'bg-transparent hover:bg-stone-100 text-stone-700 hover:text-stone-950 font-bold dark:text-stone-300 dark:hover:text-white dark:hover:bg-stone-800',
    danger:
      'bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-300 font-bold dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-white dark:border-stone-700',
  };

  return (
    <button
      className={`inline-flex items-center justify-center cursor-pointer select-none bouncy-button disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
