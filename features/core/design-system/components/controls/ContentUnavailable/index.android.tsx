/**
 * A screen with nothing to show, on Android. Compose has no content-unavailable view, so this
 * is the Material 3 empty-state layout drawn in React Native (see `./Drawn`).
 */
export { DrawnContentUnavailable as ContentUnavailable } from '@/features/core/design-system/components/controls/ContentUnavailable/Drawn';
export type {
  ContentUnavailableAction,
  ContentUnavailableProps,
} from '@/features/core/design-system/components/controls/ContentUnavailable/types';
