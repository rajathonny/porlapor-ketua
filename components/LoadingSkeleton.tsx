import styles from "./LoadingSkeleton.module.css";

interface LoadingSkeletonProps {
  cards?: number;
}

export default function LoadingSkeleton({ cards = 4 }: LoadingSkeletonProps) {
  return (
    <div className="container" aria-busy="true" aria-live="polite">
      <div className={styles.headerBlock} />
      <div className={styles.grid}>
        {Array.from({ length: cards }).map((_, idx) => (
          <div key={idx} className={styles.card}>
            <div className={styles.lineShort} />
            <div className={styles.lineTitle} />
            <div className={styles.lineBody} />
            <div className={styles.lineBody} />
          </div>
        ))}
      </div>
    </div>
  );
}
