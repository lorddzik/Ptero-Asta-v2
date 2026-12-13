import type { ClientServerResource } from '@/api/generated/types.gen';

export type Server = ClientServerResource & {
    readonly expires_at?: string | null;
    readonly suspended_reason?: string | null;
    readonly suspend_until?: string | null;
};
