import { useMemo } from 'react';
import { serverConflict, type ServerConflict } from './state';
import { implementViews } from '../registry';
import { useLoadedServer } from './loadedServer';

export interface ServerConflictModel {
    /** Why the server's pages are unavailable, or null while they are available. */
    readonly kind: ServerConflict | null;
    readonly suspendedReason?: string | null;
    readonly suspendUntil?: string | null;
    readonly expiresAt?: string | null;
}

declare module '../registry' {
    interface ViewModels {
        'server.conflict': ServerConflictModel;
    }
}

function useConflictModel(): ServerConflictModel {
    const server = useLoadedServer();
    const kind = serverConflict(server);

    return useMemo(
        () => ({
            kind,
            suspendedReason: server?.suspended_reason ?? null,
            suspendUntil: server?.suspend_until ?? null,
            expiresAt: server?.expires_at ?? null,
        }),
        [kind, server?.suspended_reason, server?.suspend_until, server?.expires_at]
    );
}

implementViews({
    'server.conflict': {
        use: useConflictModel,
        fixtures: {
            installing: () => ({ kind: 'installing' }),
            suspended: () => ({ kind: 'suspended' }),
            maintenance: () => ({ kind: 'maintenance' }),
            transferring: () => ({ kind: 'transferring' }),
            restoring: () => ({ kind: 'restoring-backup' }),
        },
    },
});
