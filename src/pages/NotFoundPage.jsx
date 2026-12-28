import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export const NotFoundPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16 bg-background-primary">
      <div className="max-w-md w-full bg-surface rounded-2xl p-8 sm:p-12 border border-border-neutral shadow-sm text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-secondary-fixed text-secondary flex items-center justify-center mx-auto shadow-xs">
          <span className="material-symbols-outlined text-[32px]">explore</span>
        </div>

        <div>
          <span className="font-headline-lg text-headline-lg font-extrabold text-primary block tracking-tight">
            404
          </span>
          <h1 className="font-headline-sm text-headline-sm font-bold text-text-primary mt-2">
            Page Not Found
          </h1>
          <p className="font-body-sm text-body-sm text-text-secondary mt-2 leading-relaxed">
            The lecture session, dashboard view, or resource you are looking for does not exist or may have expired.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/"
            className="h-12 px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-md text-label-md font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">home</span>
            <span>Back to Home</span>
          </Link>
          <button
            onClick={() => navigate(location.key !== 'default' ? -1 : '/')}
            className="h-12 px-6 rounded-lg bg-surface hover:bg-surface-container border border-border-neutral text-text-primary font-label-md text-label-md font-bold flex items-center justify-center gap-2 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Go Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};
