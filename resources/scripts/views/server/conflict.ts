import { useMemo } from 'react';
import { useCurrentUser } from '@/api/account/queries';
import { serverConflict, type ServerConflict } from './state';
import { implementViews } from '../registry';
import { useLoadedServer } from './loadedServer';

export interface ServerConflictModel {
    /** Why the server's pages are unavailable, or null while they are available. */
    readonly kind: ServerConflict | null;
    readonly suspendedReason?: string | null;
    readonly suspendUntil?: string | null;
    readonly expiresAt?: string | null;
    readonly username?: string | null;
    readonly serverName?: string | null;
}

declare module '../registry' {
    interface ViewModels {
        'server.conflict': ServerConflictModel;
    }
}

function useConflictModel(): ServerConflictModel {
    const server = useLoadedServer();
    const { username } = useCurrentUser();
    const kind = serverConflict(server);
    const suspendedReason = server.attributes.suspended_reason ?? server.suspended_reason ?? null;
    const suspendUntil = server.attributes.suspend_until ?? server.suspend_until ?? null;
    const expiresAt = server.attributes.expires_at ?? server.expires_at ?? null;
    const serverName = server.attributes.name;

    return useMemo(
        () => ({
            kind,
            suspendedReason,
            suspendUntil,
            expiresAt,
            username,
            serverName,
        }),
        [kind, suspendedReason, suspendUntil, expiresAt, username, serverName]
    );
}

implementViews({
    'server.conflict': {
        use: useConflictModel,
        fixtures: {
            installing: () => ({ kind: 'installing' }),
            suspended: () => ({ kind: 'suspended', username: 'astauser', serverName: 'Survival' }),
            maintenance: () => ({ kind: 'maintenance' }),
            transferring: () => ({ kind: 'transferring' }),
            restoring: () => ({ kind: 'restoring-backup' }),
        },
    },
});
