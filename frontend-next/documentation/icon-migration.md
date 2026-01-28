# Icon migration: `lucide-react` → `@tabler/icons-react`

This document tracks the migration of icons in `frontend-hermes/src` from Lucide to Tabler.

## Goals

- Remove `lucide-react` from dependencies.
- Replace all imports/usages with `@tabler/icons-react`.
- Avoid unsafe global renames (e.g. `Users` can be an icon or a domain component).

## Inventory (current)

- **Files importing `lucide-react`**: 136
- **Unique Lucide import specifiers (excluding types)**: 142
- **Types imported from Lucide**: `LucideIcon`

## Mapping table

Legend:
- **status**: `easy` = straightforward; `ambiguous` = needs review; `tbd` = not decided yet
- **notes**: use for name conflicts (`Users`, `File`, `Type`, `Table`) or when a semantic alternative is preferred

| lucide specifier | tabler replacement | status | notes |
|---|---|---|---|
| Activity | IconActivity | easy |  |
| AlertCircle | IconAlertCircle | easy |  |
| AlertTriangle | IconAlertTriangle | easy |  |
| AlignLeft | IconAlignLeft | easy |  |
| Archive | IconArchive | easy |  |
| ArrowDown | IconArrowDown | easy |  |
| ArrowLeft | IconArrowLeft | easy |  |
| ArrowLeftIcon | IconArrowLeft | easy | use alias if needed |
| ArrowLeftRight | IconArrowsLeftRight | ambiguous | verify exact export name |
| ArrowRight | IconArrowRight | easy |  |
| ArrowRightIcon | IconArrowRight | easy | use alias if needed |
| ArrowUp | IconArrowUp | easy |  |
| ArrowUpDown | IconArrowsUpDown | easy | repo already uses IconArrowsUpDown |
| BarChart | IconChartBar | ambiguous | verify preferred variant (ChartBar/ChartBarPopular/ChartHistogram) |
| BarChart3 | IconChartBar | ambiguous | verify preferred variant |
| Bot | IconRobot | ambiguous | verify exact export name |
| Briefcase | IconBriefcase | easy |  |
| Building | IconBuilding | easy |  |
| Building2 | IconBuilding | ambiguous | could be IconBuildingSkyscraper or similar |
| BuildingIcon | IconBuilding | easy |  |
| Calculator | IconCalculator | easy |  |
| Calendar | IconCalendar | easy |  |
| Calendar as CalendarIcon | IconCalendar as CalendarIcon | easy | keep alias |
| CalendarClock | IconCalendarClock | easy |  |
| CalendarDays | IconCalendarEvent | ambiguous | verify best semantic match |
| CalendarX | IconCalendarX | ambiguous | verify exact export name |
| Camera | IconCamera | easy |  |
| Check | IconCheck | easy |  |
| CheckCircle | IconCircleCheck | ambiguous | verify exact name (CircleCheck vs CircleCheckFilled) |
| CheckCircle2 | IconCircleCheck | ambiguous | verify exact name |
| ChevronDown | IconChevronDown | easy |  |
| ChevronLeft | IconChevronLeft | easy |  |
| ChevronLeftIcon | IconChevronLeft | easy | use alias if needed |
| ChevronRight | IconChevronRight | easy |  |
| ChevronRightIcon | IconChevronRight | easy | use alias if needed |
| ChevronsUpDownIcon | IconChevronsUpDown | ambiguous | repo uses IconSelector in some places |
| ChevronUp | IconChevronUp | easy |  |
| CircleDashed | IconCircleDashed | ambiguous | verify exact export name |
| CircleHelp | IconHelpCircle | ambiguous | verify exact export name |
| CircleStop | IconCircleSquare | ambiguous | pick best semantic match (on-hold/blocked) |
| CircleX | IconCircleX | ambiguous | verify exact export name |
| ClipboardList | IconClipboardList | easy |  |
| Clock | IconClock | easy |  |
| Clock3 | IconClock | ambiguous | verify best match (Clock/ClockHour3) |
| CogIcon | IconSettings | easy |  |
| CopyIcon | IconCopy | easy |  |
| CornerDownLeft | IconCornerDownLeft | ambiguous | verify exact export name |
| Crown | IconCrown | easy |  |
| Database | IconDatabase | easy |  |
| DatabaseIcon | IconDatabase | easy | use alias if needed |
| DollarSign | IconCurrencyDollar | easy | repo already uses IconCurrencyDollar |
| Download | IconDownload | easy |  |
| DownloadIcon | IconDownload | easy | use alias if needed |
| Edit3 | IconPencil | easy | repo already uses IconPencil |
| ExternalLink | IconExternalLink | easy | repo already uses IconExternalLink |
| Eye | IconEye | easy |  |
| EyeOff | IconEyeOff | easy |  |
| File | IconFile | easy | conflict-prone: consider `FileIcon` local alias |
| FileArchive | IconFileZip | ambiguous | verify exact export name |
| FileAudio | IconFileMusic | ambiguous | verify exact export name |
| FileCheck | IconFileCheck | easy | repo already uses IconFileCheckFilled |
| FileCode | IconFileCode | easy |  |
| FileIcon | IconFile | easy | avoid naming conflict via alias |
| FileImage | IconFileTypeJpg | ambiguous | verify best match |
| Files | IconFiles | easy |  |
| FilesIcon | IconFiles | easy | avoid naming conflict via alias |
| FileText | IconFileText | easy |  |
| FileVideo | IconFileVideo | ambiguous | verify exact export name |
| Filter | IconFilter | easy | repo already uses IconFilter |
| Flag | IconFlag | easy |  |
| Flame | IconFlame | easy |  |
| Folder | IconFolder | easy |  |
| FolderArchive | IconFolder | ambiguous | could be IconFolderDown/IconFolderOpen etc |
| FolderKanban | IconLayoutKanban | ambiguous | verify exact export name |
| FolderOpen | IconFolderOpen | ambiguous | verify exact export name |
| Ghost | IconGhost3 | ambiguous | repo already uses IconGhost3 |
| GitBranch | IconGitBranch | ambiguous | verify exact export name |
| GitBranch as DiagramIcon | IconGitBranch as DiagramIcon | ambiguous | keep alias; verify export name |
| Globe | IconWorld | ambiguous | repo uses IconWorld in design-system |
| GripVertical | IconGripVertical | easy |  |
| HelpCircle | IconHelpCircle | ambiguous | verify exact export name |
| HomeIcon | IconHome | easy |  |
| Key | IconKey | easy | repo already uses IconKey |
| Languages | IconLanguage | easy | repo already uses IconLanguage |
| Layers | IconLayers | easy |  |
| Layout | IconLayout | ambiguous | verify best match (LayoutGrid/Layout) |
| Layout as CardsIcon | IconLayout as CardsIcon | ambiguous | keep alias; verify export name |
| LayoutDashboard | IconLayoutDashboard | ambiguous | verify exact export name |
| Loader2 | IconLoader2 | ambiguous | verify exact export name |
| LogOut | IconLogout2 | easy | repo already uses IconLogout2 |
| Mail | IconMail | easy | repo already uses IconMail |
| Merge | IconGitMerge | ambiguous | verify exact export name |
| MessageCircle | IconMessage | ambiguous | verify best match (Message/Message2) |
| MessageSquare | IconMessage2 | ambiguous | verify best match |
| Milestone | IconMilestone | ambiguous | verify exact export name |
| MilestoneIcon | IconMilestone | ambiguous | verify exact export name |
| Minus | IconMinus | easy |  |
| MoonIcon | IconMoon | easy | repo already uses IconMoon |
| MoreHorizontalIcon | IconDots | ambiguous | verify best match (Dots/DotsVertical) |
| Notebook | IconNotebook | ambiguous | verify exact export name |
| PanelLeftIcon | IconPanelLeft | ambiguous | verify exact export name |
| Paperclip | IconPaperclip | easy |  |
| Pin | IconPin | easy |  |
| Play | IconPlayerPlay | ambiguous | verify exact export name |
| Plus | IconPlus | easy | repo already uses IconPlus |
| PlusCircle | IconPlus | ambiguous | could be IconPlus or IconCirclePlus |
| RefreshCw | IconRefresh | easy |  |
| ReplyAll | IconReplyAll | ambiguous | verify exact export name |
| RotateCcw | IconRotate | ambiguous | verify exact export name (Rotate/Rotate2/Refresh) |
| Save | IconDeviceFloppy | ambiguous | verify exact export name |
| Search | IconSearch | easy | repo already uses IconSearch |
| Send | IconSend | easy |  |
| Settings | IconSettings | easy |  |
| Settings2 | IconSettings2 | easy | repo already uses IconSettings2 |
| Share2 | IconShare | ambiguous | verify exact export name |
| Shield | IconShield | easy | repo already uses IconShield |
| ShieldCheckIcon | IconShieldCheck | ambiguous | verify exact export name |
| Sparkles | IconSparkles | ambiguous | verify exact export name |
| Star | IconStar | easy |  |
| SunIcon | IconSun | easy | repo already uses IconSun |
| Table | IconTable | easy | conflict-prone: consider `TableIcon` local alias |
| Table as TableIcon | IconTable as TableIcon | easy | keep alias |
| Target | IconTarget | easy |  |
| Timer | IconTimer | easy |  |
| Trash2 | IconTrash | easy | repo already uses IconTrash |
| TrendingUp | IconTrendingUp | easy |  |
| Type | IconTypography | ambiguous | verify best match (Typography/LetterT/TextSize) |
| Undo | IconArrowBackUp | ambiguous | verify best match |
| Undo2Icon | IconArrowBackUp | ambiguous | verify best match |
| Upload | IconUpload | easy |  |
| UploadCloud | IconCloudUpload | ambiguous | verify exact export name |
| User | IconUser | easy | conflict-prone: consider `UserIcon` local alias |
| User as UserIcon | IconUser as UserIcon | easy | keep alias |
| UserCheck | IconUserCheck | easy | repo already uses IconUserCheck |
| UserPlus | IconUserPlus | easy |  |
| Users | IconUsers | easy | conflict-prone: consider `UsersIcon` local alias |
| Users2 | IconUsers | easy |  |
| Users2Icon | IconUsers | easy |  |
| X | IconX | easy | repo already uses IconX |
| XCircle | IconCircleX | ambiguous | verify exact export name |
| Zap | IconZap | easy |  |

## Notes on name conflicts

For conflict-prone identifiers (`Users`, `User`, `File`, `Type`, `Table`), prefer importing with a local alias to keep component names unambiguous:\n\n- Example:\n  - `import { IconUsers as UsersIcon } from '@tabler/icons-react'`\n  - and update JSX usages that were icons only.

