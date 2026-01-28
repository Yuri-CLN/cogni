import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  IBidFileDetails,
  IBidPlaceholderDetails,
  IBidReferenceDetails,
  IProjectInformationDetails,
  ITimelineSettingsDetails,
} from '@/types/bidTypes';

export interface BidHeader {
  title: string | null;
  subtitle: string | null;
}

export interface BidOrganizationRef {
  id: string;
  name: string;
}

export interface BidState {
  files: IBidFileDetails[];
  placeholders: IBidPlaceholderDetails[];
  references: IBidReferenceDetails[];
  targetLanguages: string[];
  timelineSettings: ITimelineSettingsDetails;
  projectInformation: IProjectInformationDetails;
  managingOrganization: BidOrganizationRef | null;
  clientOrganization: BidOrganizationRef | null;
  bidId: number | null;
  bidSubject: string | null;
  bidHeader: BidHeader;
  bidsCount: number;
  bidStep: number;
}

const initialState: BidState = {
  files: [],
  placeholders: [],
  references: [],
  targetLanguages: [],
  timelineSettings: {
    bid_due_date: '',
    project_due_date: '',
    rush_job: false,
    milestones: [],
  },
  projectInformation: {
    project_name: '',
    study_id: '',
    project_description: '',
    special_instructions: '',
    glossary_requirements: '',
    style_guide_requirements: '',
  },
  bidsCount: 5,
  bidSubject: null,
  bidId: null,
  bidHeader: { title: null, subtitle: null },
  bidStep: 1,
  managingOrganization: null,
  clientOrganization: null,
};

const bidSlice = createSlice({
  name: 'bid',
  initialState,
  reducers: {
    setPlaceholders(state, action: PayloadAction<IBidPlaceholderDetails[]>) {
      state.placeholders = action.payload.map((placeholder) => ({
        ...placeholder,
        word_count:
          typeof placeholder.word_count === 'number'
            ? placeholder.word_count
            : Number(placeholder.word_count) || 0,
      }));
    },
    setReferences(state, action: PayloadAction<IBidReferenceDetails[]>) {
      state.references = action.payload;
    },
    setFiles(state, action: PayloadAction<IBidFileDetails[]>) {
      state.files = action.payload.map((file) => ({
        ...file,
        word_count:
          typeof file.word_count === 'number' ? file.word_count : Number(file.word_count) || 0,
      }));
    },
    setBidStep(state, action: PayloadAction<number>) {
      state.bidStep = action.payload;
    },
    setBidId(state, action: PayloadAction<number | null>) {
      state.bidId = action.payload;
    },
    setBidSubject(state, action: PayloadAction<string | null>) {
      state.bidSubject = action.payload;
    },
    setBidHeader(state, action: PayloadAction<BidHeader>) {
      state.bidHeader = action.payload;
    },
    setTargetLanguages(state, action: PayloadAction<string[]>) {
      state.targetLanguages = action.payload;
    },
    setProjectInformation(state, action: PayloadAction<IProjectInformationDetails>) {
      state.projectInformation = action.payload;
    },
    setTimelineSettings(state, action: PayloadAction<ITimelineSettingsDetails>) {
      state.timelineSettings = action.payload;
    },
    setManagingOrganization(state, action: PayloadAction<BidOrganizationRef | null>) {
      state.managingOrganization = action.payload;
    },
    setClientOrganization(state, action: PayloadAction<BidOrganizationRef | null>) {
      state.clientOrganization = action.payload;
    },
    resetBidState() {
      return initialState;
    },
  },
});

export const {
  setPlaceholders,
  setReferences,
  setFiles,
  setBidStep,
  setBidId,
  setBidSubject,
  setBidHeader,
  setTargetLanguages,
  setProjectInformation,
  setTimelineSettings,
  setManagingOrganization,
  setClientOrganization,
  resetBidState,
} = bidSlice.actions;

export const bidReducer = bidSlice.reducer;
