interface PracticeFeedbackProps {
  message: string;
  tone: 'neutral' | 'correct' | 'incorrect';
}

export function PracticeFeedback({ message, tone }: PracticeFeedbackProps) {
  return (
    <p className={`practice-feedback practice-feedback--${tone}`} role="status" aria-live="assertive" aria-atomic="true">
      <span aria-hidden="true">{tone === 'correct' ? '✓' : tone === 'incorrect' ? '×' : '⌖'}</span>
      {message}
    </p>
  );
}
