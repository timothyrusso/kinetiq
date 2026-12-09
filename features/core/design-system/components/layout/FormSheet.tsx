/**
 * The body of a form-sheet route: the native sheet's header, and the column under it.
 *
 * Editors are routes presented as the platform's own sheet (`presentation: 'formSheet'`, with
 * a grabber and detents), not a sheet drawn in JavaScript. The sheet's header is a native
 * header like any other screen's: a title, and the confirming action as a text button in the
 * trailing slot. A screen that is a form reads its input from route params and writes through
 * the stores and queries the rest of the app already uses; it never receives a callback.
 *
 * The title and the confirming action are drawn here, inside the sheet, rather than in the
 * native header. Android's form sheet has no header at all (react-native-screens does not
 * draw one there), so the title and the only Save button vanished; and on iOS a `fit` body
 * cannot be inset by a header it cannot measure, so the header sat over the first field.
 *
 * The sheet is the theme's `sheet` surface, lifted off the page behind, and on Android the bar
 * starts with Material's drag handle (`SheetHandle`), the grabber that platform's sheet lacks.
 *
 * `fit` bodies are plain views so a `fitToContents` detent can measure them. Taller editors
 * scroll under a bar pinned to the top of the sheet; a sheet whose body is a long list uses
 * `FormSheetList` instead, so the list is the sheet's only scroll container.
 */

import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { router } from 'expo-router';
import { memo, type ReactElement, type ReactNode, type RefObject, useCallback, useMemo, useRef, useState } from 'react';
import { type LayoutChangeEvent, ScrollView, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/features/core/design-system/components/controls/Button';
import { SheetHandle } from '@/features/core/design-system/components/layout/SheetHandle';
import { fontSizeOf, lineHeightOf, Txt } from '@/features/core/design-system/components/text/Text';
import { screenGutter, spacing, useAppTheme } from '@/features/core/theme';
import type { TKey } from '@/features/core/translations';
import { useT } from '@/features/core/translations';

interface FormSheetBarProps {
  title: string;
  /** The trailing text action. Defaults to closing the sheet under the label "Done". */
  doneLabel?: TKey;
  onDone?: () => void;
  doneDisabled?: boolean;
}

export function FormSheet({
  scroll = false,
  scrollTo,
  children,
  ...barProps
}: FormSheetBarProps & {
  /** For bodies taller than a phone's half height. */
  scroll?: boolean;
  /**
   * A view in a `scroll` body to bring to the top of the body, just under the bar, once it first
   * lays out: the row the sheet was opened for. Measured, not guessed, so Dynamic Type cannot
   * put it off screen.
   */
  scrollTo?: RefObject<View | null>;
  children: ReactNode;
}) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ScrollView>(null);
  const content = useRef<View>(null);
  const revealed = useRef(false);
  const [measuredBar, setMeasuredBar] = useState<number | null>(null);
  const barHeight = measuredBar ?? BAR_MIN_HEIGHT;
  // NOTE: once only: the content grows again as the About block's photo and steps arrive, and a
  // sheet that jumped back to the row then would fight the thumb that had scrolled away from it.
  // It waits for the bar's measured height, whose padding moves the body down and calls it again.
  const reveal = useCallback(() => {
    const target = scrollTo?.current;
    const view = scroller.current;
    if (revealed.current || measuredBar === null || target == null || view === null || content.current === null) return;
    revealed.current = true;
    target.measureLayout(content.current, (_x, y) =>
      view.scrollTo({ y: Math.max(0, y - spacing.md), animated: false }),
    );
  }, [scrollTo, measuredBar]);
  const measureBar = useCallback((e: LayoutChangeEvent) => {
    const next = Math.round(e.nativeEvent.layout.height);
    setMeasuredBar(prev => (prev === next ? prev : next));
  }, []);
  const bar = <FormSheetBar {...barProps} />;
  const footInset = { paddingBottom: insets.bottom + spacing.lg };
  if (!scroll) {
    return (
      <View style={[styles.gutter, { backgroundColor: theme.colors.sheet }]}>
        {bar}
        <View style={[styles.body, footInset]}>{children}</View>
      </View>
    );
  }
  // NOTE: the bar floats over the top of the scroll view, so Done stays in reach while the body
  // scrolls under the bar's `sheet` surface, and the body starts the bar's height down. The scroll
  // view stays the sheet's first child and fills it: that is the shape react-native-screens sizes
  // to an iOS sheet's detent, and in any other (a sticky header, or the bar above the scroll view)
  // the SwiftUI controls drew off their rows or the bar missed the reveal's scroll. The reveal
  // measures from the top of the body, so the row lands just under the bar.
  return (
    <>
      <ScrollView
        ref={scroller}
        onContentSizeChange={scrollTo === undefined ? undefined : reveal}
        // NOTE: Android's sheet (Material's BottomSheetBehavior) only yields a drag to a child
        // with nested scrolling on; without it every downward drag moved the sheet, so the list
        // could not scroll back up. At the top of the list a drag still moves the sheet.
        nestedScrollEnabled
        style={{ backgroundColor: theme.colors.sheet }}
        contentContainerStyle={[styles.gutter, { paddingTop: barHeight }]}
        scrollIndicatorInsets={{ top: barHeight }}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <View ref={content} collapsable={false} style={[styles.body, styles.pinnedBody, footInset]}>
          {children}
        </View>
      </ScrollView>
      <View
        collapsable={false}
        onLayout={measureBar}
        style={[styles.gutter, styles.pinnedBar, { backgroundColor: theme.colors.sheet }]}
      >
        {bar}
      </View>
    </>
  );
}

/**
 * A form sheet whose body is a long list: the title bar and `header` scroll away as the list's
 * header and `footer` follows its last row, so a `FlashList` is the sheet's only scroll
 * container. A virtualised list inside the `scroll` body would be two scroll containers fighting
 * over one gesture, and would render every row anyway.
 */
export function FormSheetList<T>({
  header,
  footer,
  data,
  renderItem,
  keyExtractor,
  empty,
  ...barProps
}: FormSheetBarProps & {
  /** Everything above the rows: the search, the filters. Scrolls with them. */
  header: ReactNode;
  /** Below the last row, e.g. a Load more. */
  footer?: ReactNode;
  data: readonly T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T, index: number) => string;
  /** Drawn in place of the rows while there are none: a skeleton, an error, an empty state. */
  empty: ReactElement;
}) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const contentContainerStyle = useMemo(
    () => ({ paddingHorizontal: screenGutter, paddingBottom: insets.bottom + spacing.lg }),
    [insets.bottom],
  );
  return (
    <FlashList
      // NOTE: the list is the sheet's scrolling child, so it carries the nested scrolling that
      // Android's sheet needs before it yields a drag (see `FormSheet`).
      nestedScrollEnabled
      style={{ backgroundColor: theme.colors.sheet }}
      contentContainerStyle={contentContainerStyle}
      // NOTE: a drag that scrolls the rows puts the keyboard away, and a tap on a row with the
      // keyboard up reaches the row on the first tap rather than only closing the keyboard.
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      // NOTE: FlashList 2 keeps the first visible row in place across a data change by default. A
      // sheet's rows are replaced, not prepended to, by a search or a filter, so that row reappears
      // further down the new results and the list scrolled to follow it: clearing a filter jumped
      // the list away from the top. The scroll offset is left alone instead.
      maintainVisibleContentPosition={MVCP_OFF}
      data={data}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      ListHeaderComponent={
        <>
          <FormSheetBar {...barProps} />
          <View style={[styles.body, styles.listHeader]}>{header}</View>
        </>
      }
      ListFooterComponent={footer ? <View style={[styles.body, styles.listFooter]}>{footer}</View> : null}
      ListEmptyComponent={empty}
    />
  );
}

/**
 * The pinned bar's height before it is measured, from its own tokens: the space above the title,
 * one line of it, and the gap below. Dynamic Type, a taller Done or Android's handle only add to
 * it, so the first frame never draws the body under the bar; the measurement replaces it.
 */
const BAR_MIN_HEIGHT = spacing.xl + Math.ceil(fontSizeOf('subhead') * lineHeightOf('subhead')) + spacing.lg;

/** One object, so the list's props keep their identity between renders. */
const MVCP_OFF = { disabled: true } as const;

function FormSheetBar({ title, doneLabel, onDone, doneDisabled = false }: FormSheetBarProps) {
  const { t } = useT();
  return (
    <>
      <SheetHandle />
      <View style={styles.bar}>
        <Txt variant="subhead" weight="600" accessibilityRole="header" numberOfLines={1} style={styles.flex}>
          {title}
        </Txt>
        <Button
          label={t(doneLabel ?? 'headerActions.done')}
          onPress={onDone ?? closeSheet}
          disabled={doneDisabled}
          size="sm"
        />
      </View>
    </>
  );
}

/** Close whichever sheet is on top. A sheet is always presented over something to return to. */
export function closeSheet(): void {
  if (router.canGoBack()) router.back();
}

/** A titled group inside a form, e.g. "Reps" above its stepper. */
export const FormSection = memo(function FormSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const theme = useAppTheme();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Txt variant="micro" tone="faint" uppercase tracking={0.8} style={styles.flex}>
          {title}
        </Txt>
        {action}
      </View>
      {children}
      <View style={[styles.rule, { backgroundColor: theme.colors.hairline }]} />
    </View>
  );
});

/** A row of in-content actions at the end of a form (a destructive Remove, a secondary). */
export const FormFooter = memo(function FormFooter({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.footer, style]}>{children}</View>;
});

const styles = StyleSheet.create({
  gutter: { paddingHorizontal: screenGutter },
  bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  body: { paddingTop: spacing.lg, gap: spacing.xl },
  pinnedBar: { position: 'absolute', top: 0, left: 0, right: 0, paddingBottom: spacing.lg },
  pinnedBody: { paddingTop: 0 },
  listHeader: { paddingBottom: spacing.xl },
  listFooter: { paddingTop: spacing.xl },
  section: { gap: spacing.md },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  flex: { flex: 1 },
  rule: { height: StyleSheet.hairlineWidth },
  footer: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
