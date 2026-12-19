export const ASTA_STORE_URL = 'https://sikisiki.asta-premium.my.id';

export function buildAstaBuyPanelUrl(): string {
    return `${ASTA_STORE_URL}/panel`;
}

export function buildAstaAddServerUrl(username?: string | null): string {
    const cleanUser = username?.trim();
    if (!cleanUser) {
        return `${ASTA_STORE_URL}/add-server`;
    }
    const params = new URLSearchParams({ username: cleanUser });
    return `${ASTA_STORE_URL}/add-server?${params.toString()}`;
}

export function buildAstaRenewServerUrl(username?: string | null, serverNameOrId?: string | null): string {
    const params = new URLSearchParams();
    const cleanUser = username?.trim();
    const cleanServer = serverNameOrId?.trim();
    if (cleanUser) {
        params.set('username', cleanUser);
    }
    if (cleanServer) {
        params.set('server', cleanServer);
    }
    const query = params.toString();
    return query ? `${ASTA_STORE_URL}/renew?${query}` : `${ASTA_STORE_URL}/renew`;
}
