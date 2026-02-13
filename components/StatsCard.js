import styles from './statscard.module.css';

export default function StatsCard({ title, value, icon: Icon, color = 'primary', trend }) {
    return (
        <div className={`${styles.card} ${styles[color]}`}>
            <div className={styles.iconWrapper}>
                <Icon size={24} />
            </div>
            <div className={styles.content}>
                <p className={styles.title}>{title}</p>
                <h3 className={styles.value}>{value}</h3>
                {trend && (
                    <p className={`${styles.trend} ${trend.type === 'up' ? styles.trendUp : styles.trendDown}`}>
                        {trend.type === 'up' ? '↑' : '↓'} {trend.value}
                    </p>
                )}
            </div>
        </div>
    );
}