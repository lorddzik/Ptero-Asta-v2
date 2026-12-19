import { ExternalLink, RefreshCw } from 'lucide-react';
import { Alert, cn, ServerContentBlock } from '@/sdk';
import { Slot, View, type ServerConsoleModel, type ViewProps } from '@/sdk/theme';
import { buildAstaRenewServerUrl } from '../../shared/astaStore';
import ServerExpiryBadge, { formatRemainingDuration } from '../ServerExpiryBadge';

const notices = {
    maintenance: 'The node of this server is currently under maintenance and all actions are unavailable.',
    installing: 'This server is currently running its installation process and most actions are unavailable.',
    transferring: 'This server is currently being transferred to another node and all actions are unavailable.',
} satisfies Record<NonNullable<ServerConsoleModel['notice']>, string>;

export default function ConsolePage({ model, active, className }: ViewProps<'page.server.console'>) {
    const expiresAt = model.server.attributes.expires_at ?? model.server.expires_at ?? null;
    const expiryInfo = expiresAt ? formatRemainingDuration(expiresAt, Date.now()) : null;
    const renewUrl = buildAstaRenewServerUrl(model.username, model.name);

    const ctaToneClass = expiryInfo?.expired
        ? 'border-destructive/60 bg-destructive/15 text-foreground'
        : expiryInfo?.warning
          ? 'border-caution/60 bg-warning/15 text-foreground'
          : 'border-border bg-card text-card-foreground';

    return (
        <ServerContentBlock title={active ? 'Console' : undefined} className={className}>
            {model.notice && (
                <Alert type='warning' className='mb-4'>
                    {notices[model.notice]}
                </Alert>
            )}
            <div
                className={cn(
                    'mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded border px-4 py-2.5',
                    ctaToneClass
                )}
            >
                <div className='min-w-0 text-xs sm:text-sm'>
                    {expiryInfo?.expired ? (
                        <span className='font-semibold'>
                            Masa aktif server telah habis. Segera perpanjang (+30 hari) di ASTA CLOUD sebelum server
                            dihapus permanen.
                        </span>
                    ) : expiryInfo?.warning ? (
                        <span className='font-semibold'>
                            Masa aktif server tinggal {expiryInfo.label}. Perpanjang (+30 hari) sekarang agar layanan
                            tidak terjeda.
                        </span>
                    ) : (
                        <span>
                            <span className='font-semibold text-foreground'>Perpanjang masa aktif server ini?</span>{' '}
                            <span className='text-muted-foreground'>
                                {expiryInfo
                                    ? `Sisa aktif saat ini ${expiryInfo.label}. Tambah +30 hari kapan saja via QRIS.`
                                    : 'Tambah masa aktif +30 hari otomatis via QRIS di ASTA CLOUD.'}
                            </span>
                        </span>
                    )}
                </div>
                <a
                    href={renewUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex shrink-0 items-center justify-center gap-1.5 rounded border border-border bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground no-underline transition-opacity hover:opacity-90'
                >
                    <RefreshCw className='size-3.5' />
                    <span>Perpanjang (+30 Hari)</span>
                    <ExternalLink className='size-3' />
                </a>
            </div>
            <Slot name='server.console.before' data={model.server} />
            <div className='grid grid-cols-4 gap-4 mb-4'>
                <div className='hidden sm:block sm:col-span-2 lg:col-span-3 pr-4'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <h1 className='font-header font-medium text-2xl text-foreground leading-relaxed line-clamp-1'>
                            {model.name}
                        </h1>
                        <ServerExpiryBadge expiresAt={expiresAt} />
                    </div>
                    <p className='text-sm line-clamp-2'>{model.description}</p>
                </div>
                <div className='col-span-4 sm:col-span-2 lg:col-span-1 self-end'>
                    <View name='server.power' />
                </div>
            </div>
            <div className='grid grid-cols-4 gap-2 sm:gap-4 mb-4'>
                <div className='flex col-span-4 lg:col-span-3'>
                    <View name='server.terminal' />
                </div>
                <View name='server.stats' className='col-span-4 lg:col-span-1 order-last lg:order-0' />
            </div>
            <View name='server.graphs' />
            <Slot name='server.console.after' data={model.server} />
            {model.features.map((name) => (
                <View key={name} name={name} />
            ))}
        </ServerContentBlock>
    );
}
