import type { Exercise } from '../../core/exercises';

export interface ExerciseProps {
  exercise: Exercise;
  /** Called once, as soon as the learner answers. */
  onAnswer: (correct: boolean) => void;
  /** True after answering, while feedback is shown. */
  answered: boolean;
}
