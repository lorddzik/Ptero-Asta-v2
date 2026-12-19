import { ExternalLink, RefreshCw } from 'lucide-react';
import { ScreenBlock, screenImages } from '@/sdk';
import type { ServerConflict as Conflict, ViewProps } from '@/sdk/theme';
import { buildAstaRenewServerUrl } from '../shared/astaStore';

const notices = {
    installing: {
        title: 'Running Installer',
        image: screenImages.installing,
        message: 'Your server should be ready soon, please try again in a few minutes.',
    },
    suspended: {
        title: 'Server Suspended',
        image: screenImages.error,
        message: 'This server is suspended and cannot be accessed.',
    },
    maintenance: {
        title: 'Node under Maintenance',
        image: screenImages.error,
        message: 'The node of this server is currently under maintenance.',
    },
    transferring: {
        title: 'Transferring',
        image: screenImages.restoring,
        message: 'Your server is being transferred to a new node, please check back later.',
    },
    'restoring-backup': {
        title: 'Restoring from Backup',
        image: screenImages.restoring,
        message: 'Your server is currently being restored from a backup, please check back in a few minutes.',
    },
} satisfies Record<Conflict, { title: string; image: string; message: string }>;

export default function ServerConflict({ model, className }: ViewProps<'server.conflict'>) {
    if (!model.kind) {
        return null;
    }

    let { title, image, message } = notices[model.kind];
    if (model.kind === 'suspended' && model.suspendedReason) {
        const untilLabel = model.suspendUntil ? new Date(model.suspendUntil).toLocaleString('id-ID') : null;
        if (model.suspendedReason === 'expired') {
            title = 'Masa Aktif Server Habis';
            message =
                'Server otomatis dijeda karena masa aktif 30 hari telah berakhir. Segera perpanjang melalui ASTA CLOUD dalam 3 hari sebelum server terhapus permanen.';
        } else if (model.suspendedReason === 'cpu_sp1') {
            title = 'Server Disuspend (SP1 Anti-DDoS)';
            message = untilLabel
                ? `Pelanggaran ke-1 batas CPU 700%. Server akan aktif kembali otomatis pada ${untilLabel} (15 menit).`
                : 'Pelanggaran ke-1 batas CPU 700%. Server disuspend sementara selama 15 menit.';
        } else if (model.suspendedReason === 'cpu_sp2') {
            title = 'Server Disuspend (SP2 Anti-DDoS)';
            message = untilLabel
                ? `Pelanggaran ke-2 batas CPU 700%. Server akan aktif kembali otomatis pada ${untilLabel} (1 jam). Pelanggaran berikutnya (SP3) menghapus server dan akun permanen.`
                : 'Pelanggaran ke-2 batas CPU 700%. Server disuspend selama 1 jam. Pelanggaran berikutnya (SP3) menghapus server dan akun permanen.';
        }
    }

    const showRenewCta =
        model.kind === 'suspended' && (!model.suspendedReason || model.suspendedReason === 'expired');

    if (!showRenewCta) {
        return <ScreenBlock title={title} image={image} message={message} className={className} />;
    }

    const renewUrl = buildAstaRenewServerUrl(model.username, model.serverName);

    return (
        <div className={className}>
            <ScreenBlock title={title} image={image} message={message} />
            <div className='mx-auto -mt-2 mb-8 flex max-w-xl flex-col sm:flex-row items-center justify-between gap-3 rounded border border-border bg-card px-5 py-3.5 text-card-foreground'>
                <div className='min-w-0 text-center sm:text-left'>
                    <p className='text-sm font-semibold text-foreground'>Ingin mengaktifkan kembali server ini?</p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                        Perpanjang masa aktif (+30 hari) otomatis via QRIS di ASTA CLOUD.
                    </p>
                </div>
                <a
                    href={renewUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-border bg-primary px-4 py-2 text-xs font-bold text-primary-foreground no-underline transition-opacity hover:opacity-90'
                >
                    <RefreshCw className='size-3.5' />
                    <span>Perpanjang (+30 Hari)</span>
                    <ExternalLink className='size-3' />
                </a>
            </div>
        </div>
    );
}
