import React from 'react';

interface GoldButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  isLoading?: boolean;
}

export const GoldButton: React.FC<GoldButtonProps> = ({ children, isLoading, className = '', ...props }) => {
  return (
    <button
      className={`
        relative overflow-hidden
        bg-gradient-to-br from-[#d4af37] to-[#b08d2f]
        text-white font-bold tracking-wider uppercase
        py-4 px-8 rounded-xl
        shadow-[0_6px_12px_rgba(0,0,0,0.4),inset_0_2px_4px_rgba(255,255,255,0.5)]
        hover:scale-105 hover:shadow-[0_8px_18px_rgba(212,175,55,0.5),inset_0_2px_6px_rgba(255,255,255,0.6)]
        active:scale-95
        transition-all duration-300 ease-out
        disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
        flex items-center justify-center gap-2
        ${className}
      `}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Processing...
        </>
      ) : children}
    </button>
  );
};