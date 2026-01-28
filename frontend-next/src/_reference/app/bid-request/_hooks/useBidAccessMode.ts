import {useAccess} from "@/hooks";
import {ACCESS_KEYS} from "@/permissions";

type BidAccessMode = 'pm' | 'client';

export function useBidAccessMode(): BidAccessMode {
    const { canManage: canManagePmBids } = useAccess(ACCESS_KEYS.BIDS);
    const { canManage: canManageClientBids } = useAccess(ACCESS_KEYS.CLIENT_BIDS);

    if (!canManagePmBids && !canManageClientBids) {
        throw new Error(
            'useBidAccessMode used without bid access (neither pm nor client)',
        );
    }

    if (canManagePmBids && canManageClientBids) {
        throw new Error(
            'Invalid bid access configuration: pm and client access at the same time',
        );
    }

    return canManagePmBids ? 'pm' : 'client';
}