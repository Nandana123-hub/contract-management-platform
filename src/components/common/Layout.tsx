import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import styles from './layout.module.css';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.logo}>CMP</div>
          <div>
            <div className={styles.title}>Contract Management Platform</div>
            <div className={styles.subtitle}>Blueprints → Contracts → Lifecycle</div>
          </div>
        </div>
        <nav className={styles.nav}>
          <NavLink className={({ isActive }) => (isActive ? styles.active : styles.link)} to="/dashboard">
            Dashboard
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? styles.active : styles.link)} to="/blueprints">
            Blueprints
          </NavLink>
          <NavLink className={({ isActive }) => (isActive ? styles.active : styles.link)} to="/contracts/new">
            Create Contract
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
      <footer className={styles.footer}>Local mock persistence • No backend • React + TypeScript</footer>
    </div>
  );
}
