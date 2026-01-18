import styles from './badge.module.css';

export default function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'good' | 'warn' | 'bad' }) {
  return <span className={[styles.badge, styles[tone]].join(' ')}>{label}</span>;
}
