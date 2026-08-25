import { act, fireEvent, render, screen } from '@testing-library/react';
import Toaster, { useToasts } from './Toaster';

function Probe({ type = 'success', message = 'Jane added to the queue' }) {
  const { toasts, toast, dismiss } = useToasts();
  return (
    <>
      <button type="button" onClick={() => toast(message, type)}>
        Show toast
      </button>
      <Toaster toasts={toasts} onDismiss={dismiss} />
    </>
  );
}

test('shows a success toast after an action', () => {
  render(<Probe />);

  fireEvent.click(screen.getByRole('button', { name: 'Show toast' }));

  expect(screen.getByRole('status')).toHaveTextContent('Jane added to the queue');
});

test('shows an error toast as an alert', () => {
  render(<Probe type="error" message="Couldn’t update the queue" />);

  fireEvent.click(screen.getByRole('button', { name: 'Show toast' }));

  expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t update the queue');
});

test('dismisses a toast when the close button is clicked', () => {
  render(<Probe />);

  fireEvent.click(screen.getByRole('button', { name: 'Show toast' }));
  fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('auto-dismisses a success toast', () => {
  jest.useFakeTimers();
  render(<Probe />);

  act(() => {
    fireEvent.click(screen.getByRole('button', { name: 'Show toast' }));
  });
  expect(screen.getByRole('status')).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(3500);
  });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();

  jest.useRealTimers();
});
