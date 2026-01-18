import type { ButtonHTMLAttributes } from 'react';
import styles from './button.module.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  small?: boolean;
};

export default function Button({ variant = 'secondary', small, className, ...props }: Props) {
  const cls = [styles.btn, styles[variant], small ? styles.small : '', className || '']
    .filter(Boolean)
    .join(' ');
  return <button {...props} className={cls} />;
}
