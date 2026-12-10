/** Code Arena (backend docs/API.md, «Code Arena»). */
import type { Exercise } from "./lesson";

export type ArenaTask = Exercise & { solved: boolean; attempts: number; reviewAvailable: boolean };

export type ArenaReviewTest = { name: string; call: string; expected: unknown; hidden: boolean };

export type ArenaReview = { exerciseId: number; solution: string; explanation: string; tests: ArenaReviewTest[] };
