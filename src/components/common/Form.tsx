import styles from './form.module.css';

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={[styles.input, props.className || ''].join(' ')} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={[styles.select, props.className || ''].join(' ')} />;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <div className={styles.label}>{children}</div>;
}
