import React from 'react';

const PageTitle = ({ children }) => {
  return (
    <span className="flex items-center text-2xl font-bold text-slate-600 dark:text-white uppercase">
      {children}
    </span>
  );
};

export default PageTitle;
