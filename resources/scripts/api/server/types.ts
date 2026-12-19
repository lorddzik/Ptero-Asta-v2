import type { ClientServerResource } from '@/api/generated/types.gen';

export interface AstaServerLifecycleFields {
    readonly expires_at?: string | null;
    readonly suspended_reason?: string | null;
    readonly suspend_until?: string | null;
}

export type Server = ClientServerResource &
    AstaServerLifecycleFields & {
        readonly attributes: ClientServerResource['attributes'] & AstaServerLifecycleFields;
    };
