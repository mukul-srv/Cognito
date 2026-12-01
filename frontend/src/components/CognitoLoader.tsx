import React from 'react';

const CognitoLoader: React.FC = () => (
  <div className="cognito-loader" role="status" aria-live="polite" aria-label="Loading Cognito">
    <div className="cognito-loader-mark" aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="none">
        <path d="M8 17.5c8.8-2.3 16.6-.8 24 4.6v31c-7.4-5.4-15.2-6.9-24-4.6v-31Z" />
        <path d="M56 17.5c-8.8-2.3-16.6-.8-24 4.6v31c7.4-5.4 15.2-6.9 24-4.6v-31Z" />
        <path d="M14 25c5.1-.6 9.7.2 13.8 2.5M14 32c5.1-.6 9.7.2 13.8 2.5M50 25c-5.1-.6-9.7.2-13.8 2.5M50 32c-5.1-.6-9.7.2-13.8 2.5" />
        <path className="cognito-loader-accent" d="M32 8v5M6 12l3.5 3.5M58 12l-3.5 3.5" />
      </svg>
      <span className="cognito-loader-orbit" />
    </div>
    <span className="cognito-loader-name">Cognito</span>
    <span className="cognito-loader-message">Preparing your workspace</span>
  </div>
);

export default CognitoLoader;
