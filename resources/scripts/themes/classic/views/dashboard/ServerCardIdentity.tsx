import { Server as ServerIcon } from 'lucide-react';
import { cn, ListRow } from '@/sdk';
import { Slot, type ViewProps } from '@/sdk/theme';
import ServerExpiryBadge from '../server/ServerExpiryBadge';

export default function ServerCardIdentity({ model, server, className }: ViewProps<'dashboard.serverCard.identity'>) {
    const expiresAt = server.attributes.expires_at ?? server.expires_at;

    return (
        <div className={cn('flex items-center col-span-12 sm:col-span-5 lg:col-span-6', className)}>
            <ListRow.Icon className='mr-4'>
                <ServerIcon size='1em' className='inline-block' />
            </ListRow.Icon>
            <div>
                <ListRow.Title>{model.name}</ListRow.Title>
                {!!model.description && <ListRow.Description>{model.description}</ListRow.Description>}
                {!!expiresAt && <ServerExpiryBadge expiresAt={expiresAt} compact className='mt-1' />}
            </div>
            <Slot name='dashboard.serverRow.name.after' data={server} />
        </div>
    );
}
