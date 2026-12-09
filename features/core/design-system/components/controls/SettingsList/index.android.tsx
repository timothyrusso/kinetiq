/**
 * A settings screen on Android: Material 3 list items in grouped sections.
 *
 * Material has no stepper, so a stepper row is the Material idiom for one: the value between
 * two icon buttons in the trailing slot. A multiple choice is a row with a trailing check, and
 * a text entry is Material's own filled text field.
 *
 * ## Why the sections are drawn here and not by `FieldGroup.Section`
 *
 * Expo UI's `FieldGroup.Section` wraps every child in a `ListItem` of its own and puts the
 * child in that item's headline slot. Every row here IS a `ListItem`, because it needs the
 * supporting and trailing slots, so each row came out as a list item nested in a list item:
 * the Material padding twice over on every side, and the inner item painting its own
 * container over the section's tonal card. So this file draws the same connected-list look
 * itself, one `ListItem` per row, matching `FieldSection`: the section title in `titleMedium`
 * on `onSurfaceVariant`, rows on `surfaceContainer` clipped fully round at the ends of a
 * section and slightly round between, a 2dp gap, and the footer in `bodySmall` on
 * `onSurfaceVariant`. The scroll container owns the gutter, per the platform rule.
 */

import {
  CircularProgressIndicator,
  Column,
  Row as ComposeRow,
  Host,
  Icon,
  IconButton,
  LazyColumn,
  ListItem,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Switch,
  Text,
  TextField,
  useMaterialColors,
  useNativeState,
} from '@expo/ui/jetpack-compose';
import {
  alpha,
  background,
  clickable,
  clip,
  fillMaxSize,
  fillMaxWidth,
  padding,
  Shapes,
  size,
} from '@expo/ui/jetpack-compose/modifiers';
import { memo, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import { stepperLabels } from '@/features/core/design-system/components/controls/SettingsList/stepperLabels';
import type {
  SettingsListProps,
  SettingsRow,
  SettingsSection,
} from '@/features/core/design-system/components/controls/SettingsList/types';
import { materialIcon } from '@/features/core/design-system/components/icons/materialIcons';
import { useScreenContentBottom } from '@/features/core/design-system/components/layout/insets';
import { haptics } from '@/features/core/haptics';
import { disabledContentAlpha, screenGutter, spacing, useAppTheme } from '@/features/core/theme';
import { useT } from '@/features/core/translations';

export type {
  SettingsListProps,
  SettingsRow,
  SettingsSection,
} from '@/features/core/design-system/components/controls/SettingsList/types';

export function SettingsList({ sections }: SettingsListProps) {
  const theme = useAppTheme();
  // NOTE: Compose content inside a host gets no system-bar insets of its own, and Android draws
  // edge to edge, so without this the last row scrolls to rest under the gesture bar. The
  // same bottom every pushed screen uses.
  const bottom = useScreenContentBottom();
  return (
    <Host style={styles.host} colorScheme={theme.mode} seedColor={theme.colors.accent}>
      <Sections sections={sections} danger={theme.colors.danger} bottom={bottom} />
    </Host>
  );
}

/** Inside the host, so the Material colours are the host's own scheme. */
function Sections({ sections, danger, bottom }: SettingsListProps & { danger: string; bottom: number }) {
  const colors = useMaterialColors();
  return (
    <LazyColumn
      verticalArrangement={{ spacedBy: spacing.xxl }}
      contentPadding={{ start: screenGutter, end: screenGutter, top: spacing.lg, bottom }}
      modifiers={[fillMaxSize(), background(colors.surface)]}
    >
      {sections.map(section => (
        <Section key={section.key} section={section} colors={colors} danger={danger} />
      ))}
    </LazyColumn>
  );
}

type MaterialColors = ReturnType<typeof useMaterialColors>;

/** Full at a section's ends, slight between rows: Material 3's connected list. */
const FULL = 20;
const SLIGHT = 4;
/** Section labels and footers line up with the text inside the rows, not the card edge. */
const TEXT_INSET = spacing.lg;
/** A busy row's spinner fills the trailing slot the glyphs use (24dp), with M3's thin stroke. */
const BUSY_SIZE = 24;
const BUSY_STROKE = 3;

function cornersFor(index: number, count: number) {
  const top = index === 0 ? FULL : SLIGHT;
  const bottom = index === count - 1 ? FULL : SLIGHT;
  return { topStart: top, topEnd: top, bottomStart: bottom, bottomEnd: bottom };
}

function Section({ section, colors, danger }: { section: SettingsSection; colors: MaterialColors; danger: string }) {
  const count = section.rows.length;
  return (
    <Column verticalArrangement={{ spacedBy: spacing.xs }} modifiers={[fillMaxWidth()]}>
      {section.title ? (
        <Column modifiers={[padding(TEXT_INSET, 0, TEXT_INSET, spacing.xs)]}>
          <Text color={colors.onSurfaceVariant} style={{ typography: 'titleMedium' }}>
            {section.title}
          </Text>
        </Column>
      ) : null}
      {count > 0 ? (
        <Column verticalArrangement={{ spacedBy: spacing.xxs }} modifiers={[fillMaxWidth()]}>
          {section.rows.map((row, index) => (
            <Row
              key={row.key}
              row={row}
              colors={colors}
              danger={danger}
              shape={[fillMaxWidth(), clip(Shapes.RoundedCorner(cornersFor(index, count)))]}
            />
          ))}
        </Column>
      ) : null}
      {section.footer ? (
        <Column modifiers={[padding(TEXT_INSET, spacing.xs, TEXT_INSET, 0)]}>
          <Text color={colors.onSurfaceVariant} style={{ typography: 'bodySmall' }}>
            {section.footer}
          </Text>
        </Column>
      ) : null}
    </Column>
  );
}

/**
 * A trailing glyph. One that is the whole content of a button takes `label`: Compose names an
 * icon button after the icon inside it, so without one TalkBack announces "Button" and nothing
 * else. A decorative glyph (the chevron, the check beside a title) stays unnamed.
 */
function Glyph({ name, label }: { name: 'chevron-right' | 'remove' | 'add' | 'check'; label?: string }) {
  const source = materialIcon(name);
  if (!source) return null;
  return <Icon source={source} size={24} {...(label === undefined ? {} : { contentDescription: label })} />;
}

type Modifiers = NonNullable<Parameters<typeof ListItem>[0]['modifiers']>;

/**
 * A key naming which optional `ListItem` slots a row fills. Compose composes a `ListItem`'s slots
 * once: a subtitle or trailing content that appears on a later render (data that arrived after
 * the first frame, a spinner that starts) is never drawn. Keying the item on its slot set makes
 * that change a remount, which draws it. Text changes inside an existing slot update in place.
 */
function slotKey(...present: unknown[]): string {
  return present.map(slot => (slot ? '1' : '0')).join('');
}

const Row = memo(function Row({
  row,
  colors,
  danger,
  shape,
}: {
  row: SettingsRow;
  colors: MaterialColors;
  danger: string;
  /** Width and the position-aware clip, from the section. */
  shape: Modifiers;
}) {
  const { t } = useT();
  const item = { containerColor: colors.surfaceContainer };
  switch (row.kind) {
    case 'nav':
      return (
        <ListItem key={slotKey(row.subtitle)} colors={item} modifiers={[...shape, clickable(row.onPress)]}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          {row.subtitle ? (
            <ListItem.SupportingContent>
              <Text>{row.subtitle}</Text>
            </ListItem.SupportingContent>
          ) : null}
          <ListItem.TrailingContent>
            <ComposeRow verticalAlignment="center" horizontalArrangement={{ spacedBy: spacing.sm }}>
              {row.value ? <Text>{row.value}</Text> : null}
              <Glyph name="chevron-right" />
            </ComposeRow>
          </ListItem.TrailingContent>
        </ListItem>
      );
    case 'switch': {
      const toggle = () => {
        if (row.disabled) return;
        haptics.selection();
        row.onChange(!row.value);
      };
      return (
        <ListItem colors={item} modifiers={[...shape, clickable(toggle)]}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          {row.subtitle ? (
            <ListItem.SupportingContent>
              <Text>{row.subtitle}</Text>
            </ListItem.SupportingContent>
          ) : null}
          <ListItem.TrailingContent>
            <Switch value={row.value} enabled={!row.disabled} onCheckedChange={toggle} />
          </ListItem.TrailingContent>
        </ListItem>
      );
    }
    case 'stepper': {
      const move = (delta: number) => {
        const next = Math.min(row.max, Math.max(row.min, row.value + delta));
        if (next === row.value) return;
        haptics.selection();
        row.onChange(next);
      };
      const labels = stepperLabels(row.title, t);
      return (
        <ListItem colors={item} modifiers={shape}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          {row.subtitle ? (
            <ListItem.SupportingContent>
              <Text>{row.subtitle}</Text>
            </ListItem.SupportingContent>
          ) : null}
          <ListItem.TrailingContent>
            <ComposeRow verticalAlignment="center" horizontalArrangement={{ spacedBy: spacing.xs }}>
              <IconButton onClick={() => move(-row.step)} enabled={row.value > row.min}>
                <Glyph name="remove" label={labels.decrease} />
              </IconButton>
              <Text>{row.format(row.value)}</Text>
              <IconButton onClick={() => move(row.step)} enabled={row.value < row.max}>
                <Glyph name="add" label={labels.increase} />
              </IconButton>
            </ComposeRow>
          </ListItem.TrailingContent>
        </ListItem>
      );
    }
    case 'check':
      return (
        <ListItem colors={item} modifiers={[...shape, clickable(row.onPress)]}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          {row.checked ? (
            <ListItem.TrailingContent>
              <Glyph name="check" />
            </ListItem.TrailingContent>
          ) : null}
        </ListItem>
      );
    case 'segmented':
      return (
        <ListItem colors={item} modifiers={shape}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          <ListItem.SupportingContent>
            <SingleChoiceSegmentedButtonRow>
              {row.options.map(o => (
                <SegmentedButton
                  key={o.value}
                  selected={o.value === row.value}
                  onClick={() => {
                    if (o.value === row.value) return;
                    haptics.selection();
                    row.onChange(o.value);
                  }}
                >
                  <SegmentedButton.Label>
                    <Text>{o.label}</Text>
                  </SegmentedButton.Label>
                </SegmentedButton>
              ))}
            </SingleChoiceSegmentedButtonRow>
          </ListItem.SupportingContent>
        </ListItem>
      );
    case 'info':
      return (
        <ListItem key={slotKey(row.subtitle, row.value)} colors={item} modifiers={shape}>
          <ListItem.HeadlineContent>
            <Text>{row.title}</Text>
          </ListItem.HeadlineContent>
          {row.subtitle ? (
            <ListItem.SupportingContent>
              <Text>{row.subtitle}</Text>
            </ListItem.SupportingContent>
          ) : null}
          {row.value ? (
            <ListItem.TrailingContent>
              <Text>{row.value}</Text>
            </ListItem.TrailingContent>
          ) : null}
        </ListItem>
      );
    case 'button': {
      const inactive = row.disabled === true || row.busy === true;
      return (
        <ListItem
          key={slotKey(row.busy)}
          colors={item}
          modifiers={inactive ? shape : [...shape, clickable(row.onPress)]}
        >
          <ListItem.HeadlineContent>
            <Text
              // NOTE: Material dims disabled content. Without it a Save that cannot save looked
              // exactly like one that can, since the row only drops its click handler.
              {...(row.destructive ? { color: danger } : {})}
              modifiers={inactive ? [alpha(disabledContentAlpha)] : []}
            >
              {row.title}
            </Text>
          </ListItem.HeadlineContent>
          {row.busy ? (
            <ListItem.TrailingContent>
              <CircularProgressIndicator strokeWidth={BUSY_STROKE} modifiers={[size(BUSY_SIZE, BUSY_SIZE)]} />
            </ListItem.TrailingContent>
          ) : null}
        </ListItem>
      );
    }
    case 'field':
      return <FieldRow row={row} colors={colors} shape={shape} />;
  }
});

function FieldRow({
  row,
  colors,
  shape,
}: {
  row: Extract<SettingsRow, { kind: 'field' }>;
  colors: MaterialColors;
  shape: Modifiers;
}) {
  const text = useNativeState(row.value);
  const last = useRef(row.value);
  useEffect(() => {
    if (row.value !== last.current) {
      last.current = row.value;
      text.value = row.value;
    }
  }, [row.value, text]);
  // NOTE: On the section's card like every other row, with the field filling it inside the card's
  // own padding, so a form section reads as one group rather than loose fields.
  return (
    <Column
      modifiers={[
        ...shape,
        background(colors.surfaceContainer),
        padding(spacing.lg, spacing.sm, spacing.lg, spacing.sm),
      ]}
    >
      <TextField
        value={text}
        modifiers={[fillMaxWidth()]}
        singleLine
        isError={Boolean(row.error)}
        {...(row.maxLength ? { maxLength: row.maxLength } : {})}
        keyboardOptions={{ keyboardType: row.numeric ? 'number' : 'text' }}
        onValueChange={next => {
          last.current = next;
          row.onChangeText(next);
        }}
      >
        <TextField.Label>
          <Text>{row.title}</Text>
        </TextField.Label>
        {row.placeholder ? (
          <TextField.Placeholder>
            <Text>{row.placeholder}</Text>
          </TextField.Placeholder>
        ) : null}
        {row.unit ? (
          <TextField.Suffix>
            <Text>{row.unit}</Text>
          </TextField.Suffix>
        ) : null}
        {row.error ? (
          <TextField.SupportingText>
            <Text>{row.error}</Text>
          </TextField.SupportingText>
        ) : null}
      </TextField>
    </Column>
  );
}

const styles = StyleSheet.create({ host: { flex: 1 } });
