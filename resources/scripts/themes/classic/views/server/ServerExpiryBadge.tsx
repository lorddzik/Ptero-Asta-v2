import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '@/sdk';

interface ServerExpiryBadgeProps {
    readonly expiresAt?: string | null;
    readonly compact?: boolean;
    readonly className?: string;
}

export function formatRemainingDuration(targetIso: string, nowMs: number): {
    label: string;
    expired: boolean;
    warning: boolean;
} {
    const targetMs = Date.parse(targetIso);
    if (Number.isNaN(targetMs)) {
        return { label: 'Masa aktif tidak valid', expired: false, warning: false };
    }

    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) {
        return { label: 'Masa aktif habis', expired: true, warning: true };
    }

    const totalMinutes = Math.floor(diffMs / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    let label: string;
    if (days >= 1) {
        label = `${days} hari ${hours} jam`;
    } else if (hours >= 1) {
        label = `${hours} jam ${minutes} menit`;
    } else {
        label = `${Math.max(1, minutes)} menit`;
    }

    return {
        label,
        expired: false,
        warning: diffMs <= 3 * 24 * 60 * 60 * 1000,
    };
}

export default function ServerExpiryBadge({ expiresAt, compact = false, className }: ServerExpiryBadgeProps) {
    const [nowMs, setNowMs] = useState(() => Date.now());

    useEffect(() => {
        if (!expiresAt) return;
        const timer = window.setInterval(() => setNowMs(Date.now()), 60000);
        return () => window.clearInterval(timer);
    }, [expiresAt]);

    if (!expiresAt) {
        return null;
    }

    const { label, expired, warning } = formatRemainingDuration(expiresAt, nowMs);
    const toneClass = expired
        ? 'border-red-600/60 bg-red-600/15 text-red-700 dark:border-red-400/60 dark:bg-red-500/15 dark:text-red-300'
        : warning
          ? 'border-amber-600/60 bg-amber-500/15 text-amber-800 dark:border-amber-400/60 dark:bg-amber-500/15 dark:text-amber-300'
          : 'border-border bg-card text-foreground';

    return (
        <span
            title={`Berakhir pada: ${new Date(expiresAt).toLocaleString('id-ID')}`}
            className={cn(
                'inline-flex items-center gap-1.5 rounded border font-mono font-medium',
                compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs',
                toneClass,
                className
            )}
        >
            <Clock size={12} className='shrink-0' />
            <span>{expired ? label : `Sisa Aktif: ${label}`}</span>
        </span>
    );
}
