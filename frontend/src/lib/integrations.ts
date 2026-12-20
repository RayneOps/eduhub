/** Proposed read models for future modules. IDs refer to the same Supabase identity.
 * No implemented endpoints, game engines, mutation permissions or scoring rules here.
 */
export interface WrittenWork {
  id: string;
  revisionId: string;
  title: string;
  authorIds: string[];
  topics: string[];
}
export type Publication =
  | (WrittenWork & { kind: "article" })
  | (WrittenWork & { kind: "course"; modules: { id: string; lessonIds: string[] }[] });

export interface Review {
  revisionId: string;
  reviewerId: string;
  decision: "pending" | "changes_requested" | "approved" | "rejected";
}
export interface ReadingProgress {
  revisionId: string;
  anchor: string;
  activeSeconds: number;
  completedAt: string | null;
}
export interface Comment {
  id: string;
  workId: string;
  authorId: string;
  parentId: string | null;
  text: string;
}
export interface Reaction {
  target: "comment" | "work";
  targetId: string;
  kind: string;
}
export interface GameSession {
  sessionId: string;
  gameId: string;
  rulesVersion: string;
  state: "active" | "paused" | "finished";
}
export interface Recognition {
  xp: number;
  streakDays: number;
  achievements: { id: string; earnedAt: string }[];
  badges: { id: string; awardedAt: string }[];
}

// Resolve the learner on the server. Never accept role or reward values from a client.
export interface LearnerModules {
  catalogue(): Promise<Publication[]>;
  reviewQueue(): Promise<Review[]>;
  reading(revisionId: string): Promise<ReadingProgress | null>;
  discussion(workId: string): Promise<{ comments: Comment[]; reactions: Reaction[] }>;
  sessions(): Promise<GameSession[]>;
  recognition(): Promise<Recognition>;
}

// Question sets must be frozen per attempt before randomisation is activated.
export interface WeeklyAssessmentPlan {
  pool: string;
  revisionIds: string[];
  questionCount: number;
  opensAt: string;
  closesAt: string;
  timezone: string;
  randomise: boolean;
}
