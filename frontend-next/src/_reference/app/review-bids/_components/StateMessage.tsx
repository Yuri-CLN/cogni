import type { FC, ReactNode } from 'react';

interface IStateMessageProps {
  variant: 'loading' | 'error' | 'empty';
  message?: string;
  icon?: ReactNode;
  title?: string;
}

export const StateMessage: FC<IStateMessageProps> = ({ variant, message, icon, title }) => {
  if (variant === 'loading') {
    return (
      <div className='review-bids__loading'>
        <div className='review-bids__loading-spinner' />
        Loading bids...
      </div>
    );
  }

  if (variant === 'error') {
    return (
      <div className='review-bids__error'>
        {icon}
        <h3 className='review-bids__error-title'>{title || 'Error Loading Bids'}</h3>
        <p className='review-bids__error-message'>{message}</p>
      </div>
    );
  }

  return (
    <div className='review-bids__empty'>
      {icon}
      <h3 className='review-bids__empty-title'>{title || 'No Bids Found'}</h3>
      <p className='review-bids__empty-message'>
        {message || 'No translation bids have been submitted yet.'}
      </p>
    </div>
  );
};
