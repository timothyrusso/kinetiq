import type { FeatureTier } from '@timothyrusso/arch-rules';

export const FEATURE_TIER: FeatureTier = 0;

export { useCrossFade, usePulse } from '@/features/core/design-system/components/animation/animation';
export { HeatmapCalendar, type HeatmapDay } from '@/features/core/design-system/components/charts/HeatmapCalendar';
export { LineChart, type LinePoint } from '@/features/core/design-system/components/charts/LineChart';
export { ProgressRing } from '@/features/core/design-system/components/charts/ProgressRing';
export { Button } from '@/features/core/design-system/components/controls/Button';
export { ButtonPair, type ButtonPairItem } from '@/features/core/design-system/components/controls/ButtonPair';
export { Chip } from '@/features/core/design-system/components/controls/Chip';
export { ConfirmDialog } from '@/features/core/design-system/components/controls/ConfirmDialog';
export {
  ContentUnavailable,
  type ContentUnavailableAction,
} from '@/features/core/design-system/components/controls/ContentUnavailable';
export { IconButton } from '@/features/core/design-system/components/controls/IconButton';
export { NoteField } from '@/features/core/design-system/components/controls/NoteField/NoteField';
export { SegmentedControl } from '@/features/core/design-system/components/controls/SegmentedControl';
export {
  SettingsList,
  type SettingsRow,
  type SettingsSection,
} from '@/features/core/design-system/components/controls/SettingsList';
export { Stepper } from '@/features/core/design-system/components/controls/Stepper';
export { Switch } from '@/features/core/design-system/components/controls/Switch';
export { TextInput } from '@/features/core/design-system/components/controls/TextInput';
export { ActionRow } from '@/features/core/design-system/components/display/ActionRow';
export { ACTIVITY_ICON } from '@/features/core/design-system/components/display/activityIcon';
export { Badge } from '@/features/core/design-system/components/display/Badge';
export type { BundledImage } from '@/features/core/design-system/components/display/BundledPhoto';
export { CrossFadeImage } from '@/features/core/design-system/components/display/CrossFadeImage';
export {
  ExerciseAbout,
  type ExerciseAboutContent,
} from '@/features/core/design-system/components/display/ExerciseAbout/ExerciseAbout';
export { ExerciseRow } from '@/features/core/design-system/components/display/ExerciseRow';
export { ExerciseThumb } from '@/features/core/design-system/components/display/ExerciseThumb';
export { exerciseLibraryTags, exerciseTags } from '@/features/core/design-system/components/display/exerciseTags';
export { EXERCISE_IMAGE_CACHE } from '@/features/core/design-system/components/display/imageCache';
export { ListRow } from '@/features/core/design-system/components/display/ListRow';
export { MetaLine } from '@/features/core/design-system/components/display/MetaLine';
export { NavRow } from '@/features/core/design-system/components/display/NavRow';
export { NumberedSteps } from '@/features/core/design-system/components/display/NumberedSteps';
export { RoutineRow } from '@/features/core/design-system/components/display/RoutineRow';
export { RowButton } from '@/features/core/design-system/components/display/RowButton';
export { SectionHeader } from '@/features/core/design-system/components/display/SectionHeader';
export { DurationSetStepperRow } from '@/features/core/design-system/components/display/SetStepperRow/DurationSetStepperRow';
export { RepsSetStepperRow } from '@/features/core/design-system/components/display/SetStepperRow/RepsSetStepperRow';
export { SetStepperRow } from '@/features/core/design-system/components/display/SetStepperRow/SetStepperRow';
export type { SetRpeKind } from '@/features/core/design-system/components/display/SetStepperRow/setStepperBase';
export { StatTile } from '@/features/core/design-system/components/display/StatTile';
export { SwipeToDelete } from '@/features/core/design-system/components/display/SwipeToDelete';
export { TagRow } from '@/features/core/design-system/components/display/TagRow';
export type { MetaItem, Tag } from '@/features/core/design-system/components/display/types';
export { ICON_SIZE, Icon, type IconName, IconTile } from '@/features/core/design-system/components/icons/icons';
export {
  type MaterialIconName,
  materialIcon,
  prefetchMaterialIcons,
} from '@/features/core/design-system/components/icons/materialIcons';
export { Card } from '@/features/core/design-system/components/layout/Card';
export { Divider } from '@/features/core/design-system/components/layout/Divider';
export {
  closeSheet,
  FormFooter,
  FormSection,
  FormSheet,
  FormSheetList,
} from '@/features/core/design-system/components/layout/FormSheet';
export { Gap } from '@/features/core/design-system/components/layout/Gap';
export { useScreenContentBottom, useTabContentBottom } from '@/features/core/design-system/components/layout/insets';
export { KeyboardAvoid } from '@/features/core/design-system/components/layout/KeyboardAvoid';
export { MetricGrid } from '@/features/core/design-system/components/layout/MetricGrid';
export { OverlaySurface } from '@/features/core/design-system/components/layout/OverlaySurface';
export { Rail } from '@/features/core/design-system/components/layout/Rail';
export { Row } from '@/features/core/design-system/components/layout/Row';
export { SCROLL_INSETS, ScreenHeader } from '@/features/core/design-system/components/layout/Screen';
export { Stack } from '@/features/core/design-system/components/layout/Stack';
export { RouteErrorScreen } from '@/features/core/design-system/components/states/RouteErrorScreen';
export { SplashCover } from '@/features/core/design-system/components/states/SplashCover';
export {
  EmptyState,
  ErrorState,
  SkeletonCard,
  SkeletonList,
  ThemedRefreshControl,
} from '@/features/core/design-system/components/states/states';
export { CellText } from '@/features/core/design-system/components/text/CellText';
export { MetricLabel, Txt } from '@/features/core/design-system/components/text/Text';
export { type StyleFactory, useStyles } from '@/features/core/design-system/theme/useStyles';
