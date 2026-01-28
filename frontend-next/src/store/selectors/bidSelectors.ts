import type { RootState } from '@/store/store';

export const selectBidState = (state: RootState) => state.bid;
export const selectBidId = (state: RootState) => state.bid.bidId;
export const selectBidStep = (state: RootState) => state.bid.bidStep;
export const selectBidSubject = (state: RootState) => state.bid.bidSubject;
export const selectBidHeader = (state: RootState) => state.bid.bidHeader;
export const selectBidFiles = (state: RootState) => state.bid.files;
export const selectBidPlaceholders = (state: RootState) => state.bid.placeholders;
export const selectBidReferences = (state: RootState) => state.bid.references;
export const selectBidTargetLanguages = (state: RootState) => state.bid.targetLanguages;
export const selectBidTimelineSettings = (state: RootState) => state.bid.timelineSettings;
export const selectBidProjectInformation = (state: RootState) => state.bid.projectInformation;
export const selectBidManagingOrganization = (state: RootState) => state.bid.managingOrganization;
export const selectBidClientOrganization = (state: RootState) => state.bid.clientOrganization;
