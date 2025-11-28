import clsx from 'clsx';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const Card = ({ children, className, hover = false }: CardProps) => {
  return (
    <div
      className={clsx(
        'bg-white dark:bg-slate-800 rounded-lg p-6 shadow-md border border-slate-200 dark:border-slate-700',
        hover && 'hover:shadow-lg transition-shadow duration-200 cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
};
