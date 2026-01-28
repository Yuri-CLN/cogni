/**
 * System types for Radix UI components
 * Replaces outdated type imports with universal ones
 */

import {
  AccessibleIcon,
  AspectRatio,
  Avatar,
  Badge,
  Blockquote,
  Button,
  Card,
  Checkbox,
  Code,
  Em,
  Heading,
  IconButton,
  Inset,
  Kbd,
  Link,
  Portal,
  Progress,
  Quote,
  Radio,
  RadioGroup,
  Reset,
  Separator,
  Skeleton,
  Slider,
  Slot,
  Slottable,
  Spinner,
  Strong,
  Switch,
  Text,
  Tooltip,
  VisuallyHidden,
} from '@radix-ui/themes';
import * as AlertDialog from '@radix-ui/themes/components/alert-dialog';
import * as Callout from '@radix-ui/themes/components/callout';
import * as ContextMenu from '@radix-ui/themes/components/context-menu';
import * as DataList from '@radix-ui/themes/components/data-list';
import type { ComponentPropsWithoutRef } from 'react';

// Universal types for all Radix UI components
export type RadixTextProps = ComponentPropsWithoutRef<typeof Text>;
export type RadixHeadingProps = ComponentPropsWithoutRef<typeof Heading>;
export type RadixButtonProps = ComponentPropsWithoutRef<typeof Button>;
export type RadixIconButtonProps = ComponentPropsWithoutRef<typeof IconButton>;
export type RadixBadgeProps = ComponentPropsWithoutRef<typeof Badge>;
export type RadixCardProps = ComponentPropsWithoutRef<typeof Card>;
export type RadixAvatarProps = ComponentPropsWithoutRef<typeof Avatar>;
export type RadixSwitchProps = ComponentPropsWithoutRef<typeof Switch>;
export type RadixCheckboxProps = ComponentPropsWithoutRef<typeof Checkbox>;
export type RadixProgressProps = ComponentPropsWithoutRef<typeof Progress>;
export type RadixSeparatorProps = ComponentPropsWithoutRef<typeof Separator>;
export type RadixKbdProps = ComponentPropsWithoutRef<typeof Kbd>;
export type RadixTooltipProps = ComponentPropsWithoutRef<typeof Tooltip>;
export type RadixRadioProps = ComponentPropsWithoutRef<typeof Radio>;
export type RadixRadioGroupProps = ComponentPropsWithoutRef<typeof RadioGroup.Root>;
export type RadixLinkProps = ComponentPropsWithoutRef<typeof Link>;
export type RadixSkeletonProps = ComponentPropsWithoutRef<typeof Skeleton>;
export type RadixCalloutRootProps = ComponentPropsWithoutRef<typeof Callout.Root>;
export type RadixCalloutIconProps = ComponentPropsWithoutRef<typeof Callout.Icon>;
export type RadixCalloutTextProps = ComponentPropsWithoutRef<typeof Callout.Text>;
export type RadixDataListRootProps = ComponentPropsWithoutRef<typeof DataList.Root>;
export type RadixDataListItemProps = ComponentPropsWithoutRef<typeof DataList.Item>;
export type RadixDataListLabelProps = ComponentPropsWithoutRef<typeof DataList.Label>;
export type RadixDataListValueProps = ComponentPropsWithoutRef<typeof DataList.Value>;
export type RadixSliderProps = ComponentPropsWithoutRef<typeof Slider>;
export type RadixSlotProps = ComponentPropsWithoutRef<typeof Slot>;
export type RadixSlottableProps = ComponentPropsWithoutRef<typeof Slottable>;
export type RadixAspectRatioProps = ComponentPropsWithoutRef<typeof AspectRatio>;
export type RadixBlockquoteProps = ComponentPropsWithoutRef<typeof Blockquote>;
export type RadixCodeProps = ComponentPropsWithoutRef<typeof Code>;
export type RadixQuoteProps = ComponentPropsWithoutRef<typeof Quote>;
export type RadixEmProps = ComponentPropsWithoutRef<typeof Em>;
export type RadixStrongProps = ComponentPropsWithoutRef<typeof Strong>;
export type RadixInsetProps = ComponentPropsWithoutRef<typeof Inset>;
export type RadixResetProps = ComponentPropsWithoutRef<typeof Reset>;
export type RadixAccessibleIconProps = ComponentPropsWithoutRef<typeof AccessibleIcon>;
export type RadixPortalProps = ComponentPropsWithoutRef<typeof Portal>;
export type RadixSpinnerProps = ComponentPropsWithoutRef<typeof Spinner>;
export type RadixVisuallyHiddenProps = ComponentPropsWithoutRef<typeof VisuallyHidden>;
export type RadixAlertDialogRootProps = ComponentPropsWithoutRef<typeof AlertDialog.Root>;
export type RadixAlertDialogTriggerProps = ComponentPropsWithoutRef<typeof AlertDialog.Trigger>;
export type RadixAlertDialogContentProps = ComponentPropsWithoutRef<typeof AlertDialog.Content>;
export type RadixAlertDialogTitleProps = ComponentPropsWithoutRef<typeof AlertDialog.Title>;
export type RadixAlertDialogDescriptionProps = ComponentPropsWithoutRef<typeof AlertDialog.Description>;
export type RadixAlertDialogActionProps = ComponentPropsWithoutRef<typeof AlertDialog.Action>;
export type RadixAlertDialogCancelProps = ComponentPropsWithoutRef<typeof AlertDialog.Cancel>;
export type RadixContextMenuRootProps = ComponentPropsWithoutRef<typeof ContextMenu.Root>;
export type RadixContextMenuTriggerProps = ComponentPropsWithoutRef<typeof ContextMenu.Trigger>;
export type RadixContextMenuContentProps = ComponentPropsWithoutRef<typeof ContextMenu.Content>;
export type RadixContextMenuItemProps = ComponentPropsWithoutRef<typeof ContextMenu.Item>;
export type RadixContextMenuSeparatorProps = ComponentPropsWithoutRef<typeof ContextMenu.Separator>;
export type RadixContextMenuLabelProps = ComponentPropsWithoutRef<typeof ContextMenu.Label>;
export type RadixContextMenuSubProps = ComponentPropsWithoutRef<typeof ContextMenu.Sub>;
export type RadixContextMenuSubTriggerProps = ComponentPropsWithoutRef<typeof ContextMenu.SubTrigger>;
export type RadixContextMenuSubContentProps = ComponentPropsWithoutRef<typeof ContextMenu.SubContent>;

// Helper for creating component types
export type RadixComponentProps<T extends React.ElementType> =
  ComponentPropsWithoutRef<T>;


