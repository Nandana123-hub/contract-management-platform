import type { ReactNode } from 'react';
import styles from './card.module.css';

export function Card({ children }: { children: ReactNode }) {
  return <div className={styles.card}>{children}</div>;
}

export function CardHeader({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className={styles.header}>
      <div className={styles.title}>{title}</div>
      <div>{right}</div>
    </div>
  );
}

export function CardContent({ children }: { children: ReactNode }) {
  return <div className={styles.content}>{children}</div>;
}
