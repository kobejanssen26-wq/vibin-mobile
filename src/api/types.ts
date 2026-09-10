/**
 * DTOs the app consumes. A hand-kept subset of the backend's `@shared/types`
 * (vibin-web) — kept small on purpose; add fields as screens need them.
 */
export interface Me {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  initials: string;
  emailVerified: boolean;
  age: number | null;
  locationLabel: string | null;
  bio: string | null;
}

export type GroupStatus =
  | "configuring"
  | "swiping"
  | "date_matching"
  | "planned"
  | "archived";

export interface GroupSummary {
  id: string;
  name: string;
  status: GroupStatus;
  memberCount: number;
  activeMemberCount: number;
  dateKnown: boolean;
  matchCount: number;
  progress: { voted: number; total: number } | null;
  upcomingPlan: {
    id: string;
    startsAt: number | null;
    activity: { title: string; categoryIcon: string };
  } | null;
}

export interface ActivityDTO {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryIcon: string;
  categoryLabel: string;
  provider: string | null;
  providerWebsite: string | null;
  websiteUrl: string | null;
  bookingUrl: string | null;
  ticketUrl: string | null;
  locationLabel: string;
  city: string | null;
  address: string | null;
  distanceKm: number | null;
  priceLabel: string;
  durationMin: number | null;
  minAge: number | null;
  indoorOutdoor: "indoor" | "outdoor" | "both" | null;
  tags: string[];
  imageUrl: string | null;
  imageSource: string | null;
  imageAttribution: string | null;
  availabilityNote: string;
  lastVerifiedAt: number | null;
}

export interface SwipeCard {
  activity: ActivityDTO;
  yourVote: "like" | "nope" | "superlike" | null;
  position: number;
  deckSize: number;
}

export interface SwipeState {
  groupId: string;
  status: GroupStatus;
  deckSize: number;
  queue: SwipeCard[];
  lastVoted: SwipeCard | null;
  currentProgress: { voted: number; total: number } | null;
  newMatch: MatchDTO | null;
  hasMore: boolean;
  swipedByYou: number;
  filters: GroupSettingsDTO | null;
  canChangeFilters: boolean;
  finished: boolean;
}

export interface MatchDTO {
  id: string;
  groupId: string;
  status: "activity_matched" | "complete" | "cancelled";
  needsDateMatch: boolean;
  startsAt: number | null;
  activity: ActivityDTO;
  members: { id: string; displayName: string; initials: string; avatarUrl: string | null }[];
}

export interface GroupMemberDTO {
  id: string;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  role: "creator" | "member";
  status: string;
  isYou: boolean;
}

export interface GroupDTO {
  id: string;
  name: string;
  status: GroupStatus;
  isCreator: boolean;
  activeMemberCount: number;
  inviteCode: string | null;
  inviteUrl: string | null;
  members: GroupMemberDTO[];
  settings: GroupSettingsDTO | null;
}

export interface GroupSettingsDTO {
  categories: string[];
  allActivities: boolean;
  locationLabel: string | null;
  radiusKm: number;
  budgetBand: string;
  dateMode: string;
  dateKnown: boolean;
  timeBand: string;
}

export interface PlanDTO {
  id: string;
  groupId: string;
  groupName: string;
  startsAt: number | null;
  locationLabel: string;
  activity: ActivityDTO;
  members: { id: string; displayName: string; initials: string; avatarUrl: string | null }[];
  calendar: { googleUrl: string; icsUrl: string };
}

export interface MessageDTO {
  id: string;
  kind: "text" | "system";
  body: string;
  author: { displayName: string; initials: string; avatarUrl: string | null } | null;
  isYou: boolean;
  createdAt: number;
}

export interface DateMatchState {
  status: "pending" | "no_consensus" | "matched";
  activity: { title: string };
  members: { id: string; initials: string }[];
  options: {
    id: string;
    startsAt: number;
    unanimous: boolean;
    yourVote: "yes" | "no" | "maybe" | null;
    tally: { yes: number; no: number; maybe: number; notVoted: number };
  }[];
}

export interface NotificationDTO {
  id: string;
  kind: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
  read: boolean;
  createdAt: number;
}
