import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Breadcrumb = ({ items = [] }) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-slate-500">
      <Link to="/dashboard" aria-label="Dashboard" className="flex items-center text-slate-400 transition hover:text-slate-700">
        <Home size={15} />
      </Link>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <Fragment key={item.label}>
            <ChevronRight size={14} className="text-slate-300" />
            {item.href && !isLast ? (
              <Link to={item.href} className="font-medium text-slate-500 transition hover:text-slate-700">
                {item.label}
              </Link>
            ) : (
              <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-semibold text-slate-900' : 'text-slate-500'}>
                {item.label}
              </span>
            )}
          </Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
