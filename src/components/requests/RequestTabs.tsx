import {
  Avatar,
  Button,
  Caption1,
  DrawerBody,
  DrawerFooter,
  DrawerHeader,
  DrawerHeaderTitle,
  Dropdown,
  Field,
  Input,
  MessageBar,
  MessageBarBody,
  Option,
  OverlayDrawer,
  Text,
  Textarea,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';
import { DateInput } from '../DateInput';
import { Building2, ClipboardList, MapPin, UserRound, RotateCw, HardHat, LayoutList, Package, Wrench, ChevronDown, Circle, CircleCheck, CircleExclamationPoint, FileText, MessagesSquare, Plus, Trash, X } from 'lucide-react';
import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { MARGIN_FLOOR, PEOPLE, ITEM_MASTER, SITE_SUPERVISORS } from '../../data/mockM365Data';
import { formatAED, formatDate } from '../../lib/format';
import {
  VAT_RATE,
  ids,
  lineCost,
  lineSource,
  linePrice,
  marginOk,
  needsG2,
  requestCost,
  requestMargin,
  requestValue,
  runReminder,
  stageIndex,
} from '../../lib/vr';
import { approverReply, sendQuote } from '../../lib/simulate';
import { PricingCopilot } from './PricingCopilot';
import { ProposalsPanel } from './Proposals';
import { SurveyPhotos } from './SurveyPhotos';
import { useCrm } from '../../state/CrmContext';
import { VR_PRIORITIES, type ActivityType, type Approval, type Contract, type LineSource, type PriceCategory, type PricingLine, type VRPriority, type VRRequestType, type VariableRequest } from '../../types/crm';

const priorityText = (p: VRPriority) => `${p} · ${VR_PRIORITIES.find((x) => x.id === p)?.hint ?? ''}`;
import { Chip, Mono } from '../ui';
import { ds } from '../../design/colors';

export type Update = (changes: Partial<VariableRequest>, audit?: string | { summary: string; type: ActivityType }) => void;
export type Notify = (title: string, body?: string) => void;

export const useTabStyles = makeStyles({
  grid: { display: 'grid', alignItems: 'start', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`, '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  grid3: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: `${tokens.spacingVerticalM} ${tokens.spacingHorizontalL}`, '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  full: { gridColumn: '1 / -1' },
  typeChips: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  typeChip: {
    height: '32px', padding: '0 14px', borderRadius: '999px', border: `1px solid ${ds.neutral400}`, backgroundColor: ds.white,
    font: 'inherit', fontSize: '13px', color: ds.neutral1000, cursor: 'pointer', ':hover': { backgroundColor: ds.neutral200 },
  },
  typeChipOn: { backgroundColor: ds.purple800, color: ds.white, border: `1px solid ${ds.purple800}`, fontWeight: 600, ':hover': { backgroundColor: ds.purple1000 } },
  groups: { display: 'flex', flexDirection: 'column', gap: '14px' },
  group: { padding: '16px 18px 18px', borderRadius: '12px', backgroundColor: ds.white, border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)' },
  groupHead: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: ds.neutral600 },
  groupIcon: { width: '24px', height: '24px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', backgroundColor: ds.magenta50, color: ds.neutral1000 },
  actions: { display: 'flex', gap: tokens.spacingHorizontalS, flexWrap: 'wrap', alignItems: 'center', marginTop: tokens.spacingVerticalM },
  muted: { color: tokens.colorNeutralForeground3 },
  sectionTitle: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS, fontWeight: tokens.fontWeightSemibold, margin: `${tokens.spacingVerticalXL} 0 ${tokens.spacingVerticalS}` },
  firstTitle: { marginTop: 0 },
  tiles: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: tokens.spacingHorizontalM, marginBottom: tokens.spacingVerticalL, '@media (max-width: 800px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } },
  tile: { border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', borderRadius: tokens.borderRadiusLarge, padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`, display: 'flex', flexDirection: 'column', gap: '2px' },
  tileValue: { fontSize: tokens.fontSizeBase500, fontWeight: tokens.fontWeightSemibold, lineHeight: tokens.lineHeightBase500 },
  tableWrap: { overflowX: 'auto' },
  num: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  catRow: { backgroundColor: tokens.colorNeutralBackground3, fontWeight: tokens.fontWeightSemibold, fontSize: tokens.fontSizeBase200, textTransform: 'uppercase', letterSpacing: '0.05em' },
  foot: { fontWeight: tokens.fontWeightSemibold },
  ref: { display: 'block', fontSize: '12px', color: tokens.colorNeutralForeground3 },
  qty: { width: '76px' },
  addBox: { border: `1px dashed ${tokens.colorNeutralStroke1}`, borderRadius: tokens.borderRadiusLarge, padding: tokens.spacingHorizontalM, marginTop: tokens.spacingVerticalM },
  addRow: { display: 'flex', gap: tokens.spacingHorizontalS, alignItems: 'end', flexWrap: 'wrap' },
  checks: { display: 'flex', flexDirection: 'column', gap: '6px' },
  check: { display: 'flex', gap: tokens.spacingHorizontalS, alignItems: 'flex-start' },
  ok: { color: tokens.colorStatusSuccessForeground1, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  warn: { color: tokens.colorStatusWarningForeground1, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  wait: { color: tokens.colorNeutralForeground4, fontSize: '16px', display: 'inline-flex', marginTop: '2px', flexShrink: 0 },
  kv: { display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: `6px ${tokens.spacingHorizontalL}`, alignItems: 'baseline' },
  chain: { display: 'flex', flexDirection: 'column', border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: '8px', overflow: 'hidden' },
  appr: { display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: '10px', alignItems: 'center', padding: '8px 12px', fontSize: '13px', ':not(:last-child)': { borderBottom: `1px solid ${tokens.colorNeutralStroke3}` } },
  apprHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '8px', fontSize: '13px', color: tokens.colorNeutralForeground2 },
  apprText: { display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  apprActs: { display: 'flex', gap: tokens.spacingHorizontalXS, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' },
  gate: {
    display: 'inline-flex', alignItems: 'center', fontSize: '11px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.04em', padding: '1px 7px',
    borderRadius: '4px', color: '#fff', backgroundColor: tokens.colorBrandBackground, marginRight: '6px',
  },
  gateOff: { backgroundColor: tokens.colorNeutralBackground5, color: tokens.colorNeutralForeground3 },
  gateOk: { backgroundColor: tokens.colorStatusSuccessBackground3 },
  file: { display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 10px', borderRadius: tokens.borderRadiusMedium, backgroundColor: tokens.colorNeutralBackground3, fontSize: tokens.fontSizeBase200 },
  seg: { display: 'flex', gap: '6px', flexWrap: 'wrap' },
  progressRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalM },
  cols: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.spacingHorizontalXL, '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
});

/** Pricing view: cards, mono figures and grouped lines (follows the AGFS pricing view reference). */
const usePricingStyles = makeStyles({
  page: { display: 'flex', flexDirection: 'column', gap: '14px' },
  // Same look as the dashboard's Request flow panel
  kpiPanel: { backgroundColor: tokens.colorNeutralBackground2, borderRadius: '16px', padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', gap: '14px' },
  kpiHead: { display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' },
  kpiTitle: { fontSize: '13px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.08em', textTransform: 'uppercase' },
  kpiSub: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  tiles: { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px', '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  tile: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', textAlign: 'center', minWidth: 0,
    padding: '14px 12px', borderRadius: '14px', border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', backgroundColor: tokens.colorNeutralBackground1,
  },
  tileBad: { backgroundColor: tokens.colorStatusDangerBackground1, border: `1px solid ${tokens.colorStatusDangerBorder1}` },
  tileLabel: { fontSize: '11px', lineHeight: '14px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.08em', textTransform: 'uppercase', color: tokens.colorNeutralForeground2, whiteSpace: 'nowrap' },
  tileValue: { fontSize: '20px', lineHeight: '28px', fontWeight: tokens.fontWeightBold, color: tokens.colorNeutralForeground1, whiteSpace: 'nowrap' },
  tileNote: { fontSize: '12px', lineHeight: '16px', color: tokens.colorNeutralForeground2 },
  card: { padding: '16px', borderRadius: '10px', border: `1px solid ${ds.neutral300}`, backgroundColor: tokens.colorNeutralBackground1, minWidth: 0 },
  eyebrow: { fontSize: '12px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: tokens.fontWeightSemibold, color: tokens.colorStatusDangerForeground1, marginBottom: '8px' },
  intro: { margin: '0 0 12px', fontSize: '13px', lineHeight: '19px', color: tokens.colorNeutralForeground2 },
  // Dynamics-style editable grid
  // The add block is framed by dashed lines: the row above it drops its own line
  table: { width: '100%', minWidth: '640px', borderCollapse: 'separate', borderSpacing: 0, tableLayout: 'fixed', '& tr:has(+ tr.vwo-addlabel) > td': { borderBottom: 'none' } },
  th: {
    fontSize: '12px', fontWeight: tokens.fontWeightSemibold, color: ds.neutral800, textAlign: 'left', whiteSpace: 'nowrap',
    padding: '10px 8px', backgroundColor: ds.neutral200, borderTop: `1px solid ${tokens.colorNeutralStroke2}`, borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
  },
  r: { textAlign: 'left' },
  c: { textAlign: 'center' },
  row: { ':hover': { backgroundColor: ds.neutral200 } },
  itemTop: { display: 'flex', alignItems: 'baseline', gap: '8px', minWidth: 0 },
  code: { fontSize: '11px', fontWeight: 600, color: ds.teal600, fontVariantNumeric: 'tabular-nums' },
  itemName: { display: 'block', fontSize: '13px', lineHeight: '18px', fontWeight: 600, color: ds.neutral1000, overflowWrap: 'anywhere' },
  addName: { fontWeight: 600, color: ds.neutral1000 },
  itemDesc: { display: 'block', marginTop: '2px', fontSize: '12px', lineHeight: '16px', color: ds.neutral600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  num2: { fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  cellMain: { display: 'block', fontSize: '13px', lineHeight: '20px', color: ds.neutral1000 },
  cellSub: { display: 'block', fontSize: '11px', lineHeight: '15px', color: ds.neutral600 },
  cellInput: {
    width: '100%', minWidth: 0, height: '32px',
    // No underline: a soft filled box with rounded corners, outlined on focus
    '&.fui-Input.fui-Input': { border: '1px solid transparent', borderRadius: '6px', backgroundColor: ds.neutral200 },
    '&.fui-Input.fui-Input:hover': { border: `1px solid ${ds.neutral400}` },
    '&.fui-Input.fui-Input:focus-within': { border: `1px solid ${ds.neutral600}`, backgroundColor: ds.white },
    '::after': { display: 'none' },
    '& input': { textAlign: 'left', fontVariantNumeric: 'tabular-nums', minWidth: 0, paddingLeft: '8px', paddingRight: '8px', MozAppearance: 'textfield' },
    '& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button': { WebkitAppearance: 'none', margin: 0 },
  },
  unitInput: { '& input': { paddingRight: '2px' }, paddingRight: '8px' },
  unitSfx: { fontSize: '11px', color: ds.neutral600, paddingLeft: '3px', whiteSpace: 'nowrap' },
  codeDd: { width: '100%', minWidth: 0, '& button': { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } },
  addTr: { backgroundColor: ds.neutral50, '& > td': { borderTop: 'none', borderBottom: `1px dashed ${ds.neutral400}` },
    // Entry fields in the add row are white boxes, so they read as "type here"
    '& .fui-Input.fui-Input, & .fui-Dropdown.fui-Dropdown': { backgroundColor: ds.white, border: `1px solid ${ds.neutral400}`, borderRadius: '6px' },
    '& .fui-Input::after, & .fui-Dropdown::after': { display: 'none' },
    '& .fui-Dropdown.fui-Dropdown': { minHeight: '32px' },
    '& .fui-Dropdown__button': { paddingLeft: '10px' },
    '& .fui-Input.fui-Input:focus-within, & .fui-Dropdown.fui-Dropdown:focus-within': { border: `1px solid ${ds.neutral600}` },
    '& .fui-Input.fui-Input:hover, & .fui-Dropdown.fui-Dropdown:hover': { border: `1px solid ${ds.neutral500}` } },
  // A picked item that is not in the draft yet: purple edge and tint so it reads as pending
  // The picked-but-not-added line and its hint sit in one rounded box
  addTrPending: {
    backgroundColor: ds.white,
    '& > td': { borderTop: `1px solid ${ds.neutral400}`, borderBottom: 'none' },
    '& > td:first-child': { borderLeft: `1px solid ${ds.neutral400}`, borderTopLeftRadius: '10px' },
    '& > td:last-child': { borderRight: `1px solid ${ds.neutral400}`, borderTopRightRadius: '10px' },
  },
  addHintTd: { padding: '2px 8px 10px 8px', backgroundColor: ds.white, border: `1px solid ${ds.neutral400}`, borderTop: 'none', borderBottomLeftRadius: '10px', borderBottomRightRadius: '10px' },
  addHint: { display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '8px', backgroundColor: ds.neutral200, fontSize: '12.5px', color: ds.neutral800, '& b': { fontWeight: 600, color: ds.neutral1000 } },
  addHintText: { flex: 1, minWidth: 0 },
  addHintBtn: { height: '28px', minWidth: 'auto', padding: '0 12px', borderRadius: '999px', fontSize: '12.5px', fontWeight: 600, border: 'none', backgroundColor: ds.purple800, color: ds.white, ':hover': { backgroundColor: ds.purple1000, color: ds.white }, ':hover:active': { backgroundColor: ds.purple1000, color: ds.white } },
  addHintClear: { height: '28px', minWidth: 'auto', padding: '0 10px', borderRadius: '999px', fontSize: '12.5px', color: ds.neutral600 },
  addHintIdle: { borderTop: `1px dashed ${ds.neutral400}`, padding: '10px 12px 0', fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.neutral600, backgroundColor: ds.neutral50 },
  pendFoot: { fontSize: '13px', fontWeight: 600, color: ds.neutral800, marginRight: '4px' },
  pendDot: { display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', backgroundColor: ds.neutral600, marginRight: '6px', verticalAlign: 'middle' },

  // Category switcher
  catBar: { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', padding: '4px', borderRadius: '10px', backgroundColor: ds.neutral300 },
  catTab: {
    display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px', minWidth: 0, padding: '8px 10px', border: '1px solid transparent', borderRadius: '8px',
    backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', color: ds.neutral800,
    ':hover': { backgroundColor: ds.neutral200 },
  },
  catTabOn: { backgroundColor: ds.white, border: `1px solid ${tokens.colorNeutralStroke2}`, boxShadow: tokens.shadow2, color: ds.neutral1000, ':hover': { backgroundColor: ds.white } },
  catTop: { display: 'flex', alignItems: 'center', gap: '6px', width: '100%', minWidth: 0 },
  catIcon: { display: 'inline-flex', flexShrink: 0 },
  catName: { fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  catCount: { marginLeft: 'auto', minWidth: '20px', height: '18px', padding: '0 6px', borderRadius: '9px', backgroundColor: ds.neutral400, color: ds.neutral800, fontSize: '11px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' },
  catCountOn: { backgroundColor: ds.neutral1000, color: ds.white },
  catSell: { fontSize: '12px', color: ds.neutral600, fontVariantNumeric: 'tabular-nums', paddingLeft: '22px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '100%' },
  // Item code picker: one row per item, code · name and description · default selling price
  itemList: { width: '440px', maxWidth: 'calc(100vw - 32px)', maxHeight: '360px' },
  itemOpt: { display: 'grid', gridTemplateColumns: '78px minmax(0, 1fr) auto', alignItems: 'center', columnGap: '12px', padding: '8px 10px', minHeight: '48px', fontSize: '13px' },
  optCode: { fontSize: '12px', fontWeight: 600, color: ds.teal600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  optText: { display: 'flex', flexDirection: 'column', minWidth: 0 },
  optName: { fontSize: '13px', fontWeight: 600, color: ds.neutral1000, lineHeight: '18px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  optDesc: { fontSize: '12px', color: ds.neutral600, lineHeight: '16px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  optPrice: { fontSize: '12px', color: ds.neutral800, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', textAlign: 'right' },
  optUnit: { marginLeft: '3px', color: ds.neutral600 },
  muted2: { color: ds.neutral600 },
  cat: {
    backgroundColor: tokens.colorNeutralBackground3, fontSize: '12px', letterSpacing: '0.06em', textTransform: 'uppercase',
    fontWeight: tokens.fontWeightBold, color: tokens.colorNeutralForeground2, padding: '8px',
  },
  td: { padding: '12px 8px', fontSize: '13px', verticalAlign: 'middle', borderBottom: `1px solid ${tokens.colorNeutralStroke3}`, color: tokens.colorNeutralForeground1, minWidth: 0, overflow: 'hidden' },
  // Numbers use the app font with tabular figures so columns still line up
  mono: { fontSize: '12px', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  desc: { display: 'block', lineHeight: '18px' },
  ref: { display: 'block', fontSize: '11px', lineHeight: '18px', color: tokens.colorNeutralForeground3, marginTop: '3px' },
  qtyCell: { display: 'inline-flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-start' },
  num: { width: '100%', minWidth: 0, '& input': { textAlign: 'right', fontVariantNumeric: 'tabular-nums' } },
  // Category band, as on the AGFS estimate
  tableHead: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', margin: '-16px -16px 8px', padding: '10px 16px', backgroundColor: ds.neutral200, borderBottom: `1px solid ${ds.neutral300}`, borderRadius: '10px 10px 0 0' },
  tableTitle: { fontSize: '12px', fontWeight: tokens.fontWeightBold, letterSpacing: '0.06em', textTransform: 'uppercase', color: ds.neutral600 },
  tableSub: { fontSize: '12px', color: tokens.colorNeutralForeground3 },
  src: { display: 'inline-block', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', lineHeight: '16px', fontWeight: 600, whiteSpace: 'nowrap' },
  srcNote: { whiteSpace: 'normal', overflow: 'visible' },
  srcItem: { backgroundColor: ds.purple50, color: ds.purple600 },
  srcRate: { backgroundColor: ds.neutral200, color: ds.neutral1000 },
  srcOff: { backgroundColor: ds.orange50, color: ds.orange800 },
  srcHire: { backgroundColor: ds.magenta50, color: ds.magenta800 },
  empty: { color: tokens.colorNeutralForeground3, fontStyle: 'italic' },
  addRow: {
    display: 'grid', gridTemplateColumns: '150px minmax(120px, 1fr) minmax(140px, 1.4fr) 96px 112px 112px auto', gap: '12px', alignItems: 'end',
    marginTop: '14px', paddingTop: '14px', borderTop: `1px dashed ${tokens.colorNeutralStroke2}`,
    '@media (max-width: 1100px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
  },
  addEnd: { display: 'flex', alignItems: 'center', gap: '10px', height: '38px' },
  addMargin: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold, whiteSpace: 'nowrap', color: tokens.colorNeutralForeground3 },
  addBtn: { height: '38px', minWidth: '72px', borderRadius: '6px', backgroundColor: ds.purple800, color: '#fff', border: 'none', ':hover': { backgroundColor: ds.purple1000, color: '#fff' }, ':disabled': { backgroundColor: tokens.colorNeutralBackgroundDisabled, color: tokens.colorNeutralForegroundDisabled } },
  editHead: { display: 'flex', alignItems: 'center', gap: '10px' },
  drawer: { width: '920px', maxWidth: '100vw' },
  dHead: { borderBottom: `1px solid ${tokens.colorNeutralStroke2}`, paddingBottom: '12px' },
  dSub: { fontSize: '13px', color: ds.neutral600, fontWeight: 400, marginTop: '4px' },
  dBody: { display: 'flex', flexDirection: 'column', gap: '14px', paddingTop: '16px', paddingBottom: '16px', backgroundColor: ds.neutral200 },
  dFoot: { alignItems: 'center', gap: '8px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, paddingTop: '12px' },
  dTotal: { display: 'flex', flexDirection: 'column', marginRight: 'auto', minWidth: 0 },
  dTotalVal: { fontSize: '18px', fontWeight: 700, color: ds.neutral1000, fontVariantNumeric: 'tabular-nums' },
  dTotalNote: { fontSize: '12px', color: ds.neutral600 },
  dSubmit: { backgroundColor: ds.purple800, ':hover': { backgroundColor: ds.purple1000 }, ':hover:active': { backgroundColor: ds.purple1000 } },
  editTag: { padding: '2px 8px', borderRadius: '4px', backgroundColor: ds.neutral1000, color: ds.white, fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' },
  editName: { fontSize: '15px', fontWeight: 600, color: ds.neutral1000 },
  termLine: { display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, color: ds.neutral1000 },
  totals: { display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px 32px', maxWidth: '420px', marginLeft: 'auto', fontSize: '14px' },
  totKey: { color: tokens.colorNeutralForeground2 },
  totVal: { textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: tokens.fontWeightSemibold, color: ds.neutral1000 },
  grand: { paddingTop: '10px', borderTop: `1px solid ${tokens.colorNeutralStroke2}`, fontSize: '16px', fontWeight: tokens.fontWeightBold, color: ds.neutral1000 },
  floorWarn: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' },
  unit: { fontSize: '12px', color: tokens.colorNeutralForeground2, minWidth: '22px', textAlign: 'left' },
  tf: { padding: '12px 8px', fontSize: '13px', backgroundColor: ds.neutral200, borderBottom: `1px solid ${tokens.colorNeutralStroke2}` },
  totalRow: { borderTop: `1px solid ${tokens.colorNeutralStroke2}` },
  strong: { fontWeight: tokens.fontWeightSemibold },
  cols: { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '14px', '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } },
  terms: { display: 'grid', gridTemplateColumns: 'max-content 1fr', gap: '8px 24px', alignItems: 'center', fontSize: '13px' },
  termKey: { color: tokens.colorNeutralForeground2 },
  note: {
    marginTop: '12px', padding: '10px 12px', borderRadius: '8px', fontSize: '12px', lineHeight: '17px',
    backgroundColor: tokens.colorPaletteLavenderBackground2, color: tokens.colorNeutralForeground1, border: `1px solid ${tokens.colorPaletteLavenderBorderActive}`,
  },
  submitBar: { display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' },
  submitNote: { fontSize: '13px', color: tokens.colorNeutralForeground2 },
});

/** Contract summary on the Details tab: name and status, job codes, variation budget. */
function ContractCard({ contract: c, jobCode }: { contract: Contract; jobCode?: string }) {
  const s = useContractStyles();
  const active = new Date(c.end) >= new Date();
  const used = c.varBudget ? Math.min(1, c.varUsed / c.varBudget) : 0;
  const left = c.varBudget - c.varUsed;
  return (
    <div className={s.card}>
      <div className={s.head}>
        <div className={s.titleCol}>
          <span className={s.name}>{c.name}</span>
          <Mono className={s.code}>{c.code}</Mono>
        </div>
        <Chip tone={active ? 'good' : 'bad'} dot>{active ? `Active to ${formatDate(c.end)}` : `Ended ${formatDate(c.end)}`}</Chip>
      </div>
      <div className={s.grid}>
        <div className={s.cell}>
          <span className={s.label}>Parent job code</span>
          <Mono className={s.value}>{c.parentJob}</Mono>
        </div>
        <div className={s.cell}>
          <span className={s.label}>Variation job code</span>
          {jobCode ? <Mono className={s.value}>{jobCode}</Mono> : <span className={s.none}>Created when the PO is attached</span>}
        </div>
        <div className={s.cell}>
          <span className={s.label}>Variation budget</span>
          {c.varExists && c.varBudget ? (
            <>
              <span className={s.value}>{formatAED(c.varUsed)} <span className={s.of}>of {formatAED(c.varBudget)}</span></span>
              <span className={s.bar} aria-hidden><span className={s.fill} style={{ width: `${used * 100}%`, backgroundColor: used > 0.85 ? tokens.colorStatusDangerForeground1 : used > 0.6 ? tokens.colorStatusWarningForeground1 : tokens.colorStatusSuccessForeground1 }} /></span>
              <span className={s.of}>{formatAED(left)} left</span>
            </>
          ) : <span className={s.none}>Not set</span>}
        </div>
      </div>
    </div>
  );
}

const useContractStyles = makeStyles({
  card: { border: `1px solid ${ds.neutral300}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 14px rgba(0,0,0,0.04)', borderRadius: '12px', overflow: 'hidden' },
  head: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', padding: '12px 16px', borderBottom: `1px solid ${tokens.colorNeutralStroke3}` },
  titleCol: { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 },
  name: { fontSize: '14px', fontWeight: tokens.fontWeightSemibold },
  code: { color: tokens.colorNeutralForeground3 },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', backgroundColor: tokens.colorNeutralBackground2,
    '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
  },
  cell: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px 16px', minWidth: 0, borderRight: `1px solid ${tokens.colorNeutralStroke3}`, ':last-child': { borderRight: 'none' } },
  label: { fontSize: '11px', fontWeight: tokens.fontWeightSemibold, letterSpacing: '0.06em', textTransform: 'uppercase', color: tokens.colorNeutralForeground3 },
  value: { fontSize: '13px', fontWeight: tokens.fontWeightSemibold, color: tokens.colorNeutralForeground1 },
  of: { fontSize: '12px', fontWeight: tokens.fontWeightRegular, color: tokens.colorNeutralForeground3 },
  none: { fontSize: '13px', color: tokens.colorNeutralForeground3 },
  bar: { display: 'block', height: '4px', borderRadius: '2px', backgroundColor: tokens.colorNeutralBackground5, overflow: 'hidden', marginTop: '2px' },
  fill: { display: 'block', height: '100%', borderRadius: '2px' },
});

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

function SectionTitle({ icon, children, first }: { icon: ReactNode; children: ReactNode; first?: boolean }) {
  const s = useTabStyles();
  return <div className={mergeClasses(s.sectionTitle, first && s.firstTitle)}>{icon}{children}</div>;
}

export function Check2({ state, children }: { state: 'ok' | 'warn' | 'wait'; children: ReactNode }) {
  const s = useTabStyles();
  return (
    <div className={s.check}>
      <span className={state === 'ok' ? s.ok : state === 'warn' ? s.warn : s.wait}>{state === 'ok' ? <CircleCheck /> : state === 'warn' ? <CircleExclamationPoint /> : <Circle />}</span>
      <Text size={300}>{children}</Text>
    </div>
  );
}

export function GateTag({ g, state = 'on' }: { g: string; state?: 'on' | 'off' | 'ok' }) {
  const s = useTabStyles();
  return <span className={mergeClasses(s.gate, state === 'off' && s.gateOff, state === 'ok' && s.gateOk)}>{g}</span>;
}

// ── Details ───────────────────────────────────────────────────────────────────
export type DetailsDraft = Pick<VariableRequest, 'title' | 'description' | 'site' | 'location' | 'contract' | 'channel' | 'requestType' | 'requestedBy' | 'neededBy' | 'priority'> & { surveyor: string };
export const toDetailsDraft = (r: VariableRequest): DetailsDraft => ({
  title: r.title, description: r.description, site: r.site, location: r.location, contract: r.contract, channel: r.channel,
  requestType: r.requestType, requestedBy: r.requestedBy, neededBy: r.neededBy, priority: r.priority ?? 'Normal', surveyor: r.survey.surveyor ?? r.supervisor,
});

export function DetailsTab({ r, contract, draft, setDraft, dirty, onSave, onDiscard }: {
  r: VariableRequest; contract?: Contract; draft: DetailsDraft; setDraft: (d: DetailsDraft) => void; dirty: boolean; onSave: () => void; onDiscard: () => void;
}) {
  const s = useTabStyles();
  const { contracts } = useCrm();
  const set = <K extends keyof DetailsDraft>(k: K, val: DetailsDraft[K]) => setDraft({ ...draft, [k]: val });
  const clientContracts = contracts.filter((c) => c.client === r.client);

  return (
    <>
      <div className={s.groups}>
        <section className={s.group} aria-label="Request">
          <div className={s.groupHead}><span className={s.groupIcon}><ClipboardList size={14} /></span>Request</div>
          <div className={s.grid}>
          <Field className={s.full} label="Scope" required><Input appearance="filled-darker" value={draft.title} onChange={(_, d) => set('title', d.value)} /></Field>
          <Field className={s.full} label="Work requested" required>
            <Textarea appearance="filled-darker" value={draft.description} rows={3} resize="vertical" onChange={(_, d) => set('description', d.value)} />
          </Field>
          <Field label="Request type" hint={draft.requestType === 'Full project' ? 'AC or MEP work, usually above \u20C3\u202F100,000: site manager and Commercial approve.' : 'Usually small: the site manager approves.'}>
            <div className={s.typeChips} role="radiogroup" aria-label="Request type">
              {([['Additional service', 'Additional service'], ['Full project', 'Full project (AC, MEP)']] as [VRRequestType, string][]).map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={draft.requestType === k} className={mergeClasses(s.typeChip, draft.requestType === k && s.typeChipOn)} onClick={() => set('requestType', k)}>
                  {label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Needed by"><DateInput appearance="filled-darker" value={draft.neededBy?.slice(0, 10) ?? ''} onChange={(dv) => set('neededBy', dv || undefined)} /></Field>
          <Field label="Priority">
            <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={priorityText(draft.priority ?? 'Normal')} selectedOptions={[draft.priority ?? 'Normal']} onOptionSelect={(_, d) => d.optionValue && set('priority', d.optionValue as VRPriority)}>
              {VR_PRIORITIES.map((p) => <Option key={p.id} value={p.id} text={priorityText(p.id)}>{priorityText(p.id)}</Option>)}
            </Dropdown>
          </Field>
          {r.attachments?.length ? (
            <Field className={s.full} label="Attachments">
              <SurveyPhotos photos={r.attachments} editable={false} onChange={() => {}} onError={() => {}} />
            </Field>
          ) : null}
          </div>
        </section>
        <section className={s.group} aria-label="Client">
          <div className={s.groupHead}><span className={s.groupIcon}><Building2 size={14} /></span>Client</div>
          <div className={s.grid}>
          <Field label="Client account"><Input appearance="filled-darker" value={`${r.client} · ${contract?.clientCode ?? ''}`} readOnly /></Field>
          <Field label="Client contact"><Input appearance="filled-darker" value={draft.requestedBy} onChange={(_, d) => set('requestedBy', d.value)} /></Field>
          </div>
        </section>
        <section className={s.group} aria-label="Contract and site">
          <div className={s.groupHead}><span className={s.groupIcon}><MapPin size={14} /></span>Contract and site</div>
          <div className={s.grid}>
          <Field label="Contract">
            <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker"
              value={draft.contract}
              selectedOptions={[draft.contract]}
              onOptionSelect={(_, d) => {
                const c = contracts.find((x) => x.code === d.optionValue);
                if (c) setDraft({ ...draft, contract: c.code, site: c.site });
              }}
            >
              {clientContracts.map((c) => <Option key={c.code} value={c.code} text={c.code}>{c.code} · {c.name}</Option>)}
            </Dropdown>
          </Field>
          <Field label="Site"><Input appearance="filled-darker" value={draft.site} readOnly /></Field>
          <Field label="Location on site"><Input appearance="filled-darker" value={draft.location ?? ''} placeholder="e.g. roof, Block B" onChange={(_, d) => set('location', d.value)} /></Field>
          </div>
        </section>
        <section className={s.group} aria-label="Ownership">
          <div className={s.groupHead}><span className={s.groupIcon}><UserRound size={14} /></span>Ownership</div>
          <div className={s.grid}>
          <Field label="Owner (site supervisor)">
            <Input appearance="filled-darker" value={r.supervisor} readOnly />
          </Field>
          <Field label="Site survey assigned to">
            <Dropdown expandIcon={<ChevronDown size={16} />} appearance="filled-darker" value={draft.surveyor} selectedOptions={[draft.surveyor]} onOptionSelect={(_, d) => d.optionValue && set('surveyor', d.optionValue)}>
              {SITE_SUPERVISORS.map((p) => <Option key={p.name} value={p.name}>{p.name}</Option>)}
            </Dropdown>
          </Field>
          <Field label="D365 lead"><Input appearance="filled-darker" value={r.leadId ?? 'Not created yet'} readOnly /></Field>
          </div>
        </section>
      </div>
      {contract && (
        <>
          <SectionTitle icon={<FileText />}>Contract</SectionTitle>
          <ContractCard contract={contract} jobCode={r.jobCode.checked ? r.jobCode.code ?? contract.varJob : undefined} />
        </>
      )}
      <div className={s.actions}>
        <Button appearance="primary" disabled={!dirty} onClick={onSave}>Save changes</Button>
        <Button disabled={!dirty} onClick={onDiscard}>Discard changes</Button>
      </div>
    </>
  );
}

// ── Site survey: see SiteSurvey.tsx ──────────────────────────────────────────
export { SurveyTab } from './SiteSurvey';

// ── Pricing view ──────────────────────────────────────────────────────────────
const CATS: PriceCategory[] = ['Services', 'Materials', 'Subcontractor'];
const CAT_ICON: Record<PriceCategory | 'All', ReactNode> = {
  All: <LayoutList size={16} />, Services: <Wrench size={16} />, Materials: <Package size={16} />, Subcontractor: <HardHat size={16} />,
};
const CAT_ONE: Record<PriceCategory, string> = { Services: 'Service', Materials: 'Material', Subcontractor: 'Subcontractor item' };

function SourceChip({ source }: { source: LineSource }) {
  const p = usePricingStyles();
  const tone = { 'Item master': p.srcItem, 'Rate card': p.srcRate, 'Off rate card': p.srcOff, 'Framework hire': p.srcHire }[source];
  return <span className={mergeClasses(p.src, tone)}>{source}</span>;
}

export function PricingTab({ r, contract, update, notify }: { r: VariableRequest; contract?: Contract; update: Update; notify: Notify }) {
  const s = useTabStyles();
  const p = usePricingStyles();
  const blank = { code: '', qty: '1', cost: '', sell: '' };
  const [add, setAdd] = useState<Record<PriceCategory, typeof blank>>({ Services: blank, Materials: blank, Subcontractor: blank });
  const [reason, setReason] = useState(r.pricing.belowFloorReason ?? '');
  useEffect(() => setReason(r.pricing.belowFloorReason ?? ''), [r.id, r.pricing.belowFloorReason]);

  // The side panel edits one draft. Normally that is the open draft; while a quote is out for
  // approval, another draft can be edited on its own without touching the quote.
  const [editId, setEditId] = useState<string>();
  const [isNew, setIsNew] = useState(false);
  const openProposal = (r.pricing.proposals ?? []).find((x) => x.id === (editId ?? r.pricing.activeId) && !x.archived);
  const side = !!openProposal && openProposal.id !== r.pricing.activeId;
  const eLines = side ? openProposal.lines : r.pricing.lines;
  const er: VariableRequest = side ? { ...r, pricing: { ...r.pricing, lines: eLines } } : r;
  const value = requestValue(er);
  const cost = requestCost(er);
  const margin = requestMargin(er);
  const gmOk = marginOk(er);
  const editable = (stageIndex(r.stage) <= stageIndex('Pricing & Quotation') && !r.quote.number) || side;
  // While pricing, work one category at a time; once the quote exists, review everything together.
  const [catView, setCatView] = useState<PriceCategory | 'All'>(editable ? 'Services' : 'All');
  const [editing, setEditing] = useState(false);

  const closeEditor = () => { setEditing(false); setEditId(undefined); setIsNew(false); };
  // Discard a draft that was just created: remove it and reopen the draft that was open before.
  const discardNew = () => {
    if (!openProposal) return closeEditor();
    const rest = (r.pricing.proposals ?? []).filter((x) => x.id !== openProposal.id);
    const keep = r.pricing.activeId === openProposal.id ? [...rest].reverse().find((x) => !x.archived) : rest.find((x) => x.id === r.pricing.activeId);
    update({ pricing: { ...r.pricing, proposals: rest, activeId: keep?.id, lines: keep?.lines ?? [] } }, `${openProposal.name} discarded before it was created.`);
    closeEditor();
  };
  // Lines belong to the draft being edited; r.pricing.lines mirrors the open draft only.
  const setLines = (lines: PricingLine[], audit?: Parameters<Update>[1]) =>
    update({ pricing: { ...r.pricing, ...(side ? {} : { lines }), proposals: (r.pricing.proposals ?? []).map((x) => (x.id === openProposal?.id ? { ...x, lines, updatedOn: new Date().toISOString() } : x)) } }, audit);
  const patchLine = (id: string, patch: Partial<PricingLine>) => setLines(eLines.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const num = (v: string) => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : 0; };
  const setAddFor = (cat: PriceCategory, patch: Partial<typeof blank>) => setAdd((prev) => ({ ...prev, [cat]: { ...prev[cat], ...patch } }));

  // Picking an item code fills the name and description, and suggests the item master prices.
  const pickCode = (cat: PriceCategory, code: string) => {
    const it = ITEM_MASTER.find((i) => i.code === code);
    setAddFor(cat, { code, cost: it ? String(it.cost) : '', sell: it ? String(it.sell) : '' });
  };
  const addLine = (cat: PriceCategory) => {
    const a = add[cat];
    const it = ITEM_MASTER.find((i) => i.code === a.code);
    const q = Number(a.qty), c = Number(a.cost), sl = Number(a.sell);
    if (!it || !(q > 0) || !(c >= 0) || !(sl > 0)) return;
    const line: PricingLine = { id: `L${Date.now().toString(36)}`, cat, code: it.code, name: it.name, desc: it.desc, unit: it.unit, qty: q, cost: c, sell: sl, source: it.source, sourceNote: it.sourceNote };
    setLines([...eLines, line], `${CAT_ONE[cat]} added: ${it.code} ${it.name} × ${q} ${it.unit}, cost ${formatAED(c)}, selling ${formatAED(sl)}.`);
    setAdd((prev) => ({ ...prev, [cat]: blank }));
  };

  // Submitting a proposal makes it the quote: it opens, gets a quote number and goes for approval.
  const submit = (id: string) => {
    const now = new Date().toISOString();
    const prop = (r.pricing.proposals ?? []).find((x) => x.id === id)!;
    const quote = ids(r).quote;
    const pr = { ...r, pricing: { ...r.pricing, lines: prop.lines } };
    const ok = marginOk(pr);
    const g2 = needsG2(pr);
    update(
      {
        // A new quote replaces an expired one: fresh number, not yet sent, back in Pricing for approval
        quote: { ...r.quote, number: quote, generatedOn: now, validDays: 14, sentOn: undefined },
        ...(r.stage !== 'Pricing & Quotation' ? { stage: 'Pricing & Quotation' as const } : {}),
        pricing: { ...r.pricing, lines: prop.lines, activeId: id, submittedBy: PEOPLE.pricing.name, belowFloorReason: ok ? undefined : (reason.trim() || r.pricing.belowFloorReason) },
        approvals: {
          g1: { ...r.approvals.g1, status: 'Pending', requestedOn: now },
          g2: g2 ? { ...r.approvals.g2, status: 'Pending', requestedOn: now } : r.approvals.g2,
        },
      },
      { summary: `${PEOPLE.pricing.name} submitted ${prop.name} as quote ${quote} for approval at ${formatAED(requestValue(pr))} before VAT, margin ${pct(requestMargin(pr))}. ${g2 ? 'Site manager, then BD or Commercial, to approve.' : 'Site manager to approve.'}`, type: 'Teams Message' },
    );
    notify('Submitted for approval', `${prop.name} · ${quote}`);
  };
  const send = () => {
    const res = sendQuote(r);
    update(res.patch, res.logs[0]);
    notify(res.toast, res.body);
  };

  const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const marginColor = (ok: boolean) => (ok ? tokens.colorStatusSuccessForeground1 : tokens.colorStatusDangerForeground1);

  const renderTable = (cat: PriceCategory) => {
    const rows = eLines.filter((l) => l.cat === cat);
    const a = add[cat];
    const it = ITEM_MASTER.find((i) => i.code === a.code);
    const catCost = rows.reduce((n, l) => n + lineCost(l), 0);
    const catSell = rows.reduce((n, l) => n + linePrice(l), 0);
    const aQty = Number(a.qty) || 0;
    const aCost = Number(a.cost) || 0;
    const aSell = Number(a.sell) || 0;
    const canAdd = !!it && aQty > 0 && aSell > 0;
    const marginCell = (cost: number, price: number, strong?: boolean) => {
      const m = price - cost;
      const pc = cost ? m / cost : null;
      return (
        <td className={mergeClasses(p.td, p.r, p.num2, strong && p.strong)}>
          <span className={p.cellMain}>{price || cost ? money(m) : '—'}</span>
          <span className={p.cellSub} style={{ color: pc == null ? undefined : marginColor(pc >= MARGIN_FLOOR), fontWeight: 600 }}>{pc == null ? '' : pct(pc)}</span>
        </td>
      );
    };
    return (
      <section className={p.card} aria-label={cat}>
        {catView === 'All' && (
          <div className={p.tableHead}>
            <span className={p.tableTitle}>{cat}</span>
            <span className={p.tableSub}>{rows.length} item{rows.length === 1 ? '' : 's'}</span>
          </div>
        )}
        <div className={s.tableWrap}>
          <table className={p.table} aria-label={`${cat} lines`}>
            <colgroup>
              <col />
              <col style={{ width: 112 }} />
              <col style={{ width: 92 }} /><col style={{ width: 82 }} /><col style={{ width: 82 }} />
              <col style={{ width: 86 }} /><col style={{ width: 86 }} /><col style={{ width: 76 }} />
              {editable && <col style={{ width: 48 }} />}
            </colgroup>
            <thead>
              <tr>
                <th className={p.th}>Item</th>
                <th className={p.th}>Source</th>
                <th className={mergeClasses(p.th, p.r)}>Units</th>
                <th className={mergeClasses(p.th, p.r)}>Cost price</th>
                <th className={mergeClasses(p.th, p.r)}>Selling price</th>
                <th className={mergeClasses(p.th, p.r)}>Total cost</th>
                <th className={mergeClasses(p.th, p.r)}>Total price</th>
                <th className={mergeClasses(p.th, p.r)}>Margin</th>
                {editable && <th className={p.th}><span className="visually-hidden">Actions</span></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => { const src = lineSource(l); return (
                <tr key={l.id} className={p.row}>
                  <td className={p.td}>
                    <span className={p.itemName} title={`${l.code} · ${l.desc}`}>{l.name}</span>
                    <span className={mergeClasses(p.itemDesc, p.srcNote)}>{src.note.replace(/-/g, '\u2011')}</span>
                  </td>
                  <td className={p.td}><SourceChip source={src.source} /></td>
                  <td className={mergeClasses(p.td, p.r, p.num2)}>
                    {editable
                      ? <Input appearance="outline" className={mergeClasses(p.cellInput, p.unitInput)} size="small" type="number" min={0} value={String(l.qty)} aria-label={`Units: ${l.name}`} contentAfter={<span className={p.unitSfx}>{l.unit}</span>} onChange={(_, d) => patchLine(l.id, { qty: num(d.value) })} />
                      : <><span className={p.cellMain}>{l.qty}</span><span className={p.cellSub}>{l.unit}</span></>}
                  </td>
                  <td className={mergeClasses(p.td, p.r, p.num2)}>
                    {editable
                      ? <Input appearance="outline" className={p.cellInput} size="small" type="number" min={0} value={String(l.cost)} aria-label={`Cost price: ${l.name}`} onChange={(_, d) => patchLine(l.id, { cost: num(d.value) })} />
                      : <span className={p.cellMain}>{money(l.cost)}</span>}
                  </td>
                  <td className={mergeClasses(p.td, p.r, p.num2)}>
                    {editable
                      ? <Input appearance="outline" className={p.cellInput} size="small" type="number" min={0} value={String(l.sell)} aria-label={`Selling price: ${l.name}`} onChange={(_, d) => patchLine(l.id, { sell: num(d.value) })} />
                      : <span className={p.cellMain}>{money(l.sell)}</span>}
                  </td>
                  <td className={mergeClasses(p.td, p.r, p.num2)}><span className={p.cellMain}>{money(lineCost(l))}</span></td>
                  <td className={mergeClasses(p.td, p.r, p.num2)}><span className={p.cellMain}>{money(linePrice(l))}</span></td>
                  {marginCell(lineCost(l), linePrice(l))}
                  {editable && (
                    <td className={mergeClasses(p.td, p.c)}>
                      <Button size="small" appearance="subtle" icon={<Trash size={15} />} aria-label={`Remove ${l.name}`} onClick={() => setLines(eLines.filter((x) => x.id !== l.id), `${CAT_ONE[cat]} removed: ${l.code} ${l.name}.`)} />
                    </td>
                  )}
                </tr>
              ); })}
              {rows.length === 0 && !editable && (
                <tr><td className={mergeClasses(p.td, p.empty)} colSpan={8}>No {cat.toLowerCase()}.</td></tr>
              )}
              {/* Add line: pick the item code, then enter units, cost and selling price */}
              {editable && !it && (
                <tr className="vwo-addlabel"><td colSpan={9} className={p.addHintIdle}>Add a {CAT_ONE[cat].toLowerCase()}</td></tr>
              )}
              {editable && (
                <tr className={mergeClasses(p.addTr, it && p.addTrPending)} onKeyDown={(e) => { if (e.key === 'Enter' && canAdd && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); addLine(cat); } }}>
                  <td className={p.td}>
                    <Dropdown className={p.codeDd} size="small" expandIcon={<ChevronDown size={14} />} appearance="outline" placeholder="Select item code" value={it ? it.code : ''} selectedOptions={a.code ? [a.code] : []} onOptionSelect={(_, d) => pickCode(cat, d.optionValue ?? '')} aria-label={`${cat} item code`}
                      positioning={{ position: 'below', align: 'start', matchTargetSize: undefined }} listbox={{ className: p.itemList }}>
                      {ITEM_MASTER.filter((i) => i.cat === cat).map((i) => (
                        <Option key={i.code} value={i.code} text={`${i.code} · ${i.name}`} className={p.itemOpt} checkIcon={null}>
                          <span className={p.optCode}>{i.code}</span>
                          <span className={p.optText}>
                            <span className={p.optName}>{i.name}</span>
                            <span className={p.optDesc}>{i.desc}</span>
                          </span>
                          <span className={p.optPrice}>{money(i.sell)}<span className={p.optUnit}>/ {i.unit}</span></span>
                        </Option>
                      ))}
                    </Dropdown>
                  </td>
                  <td className={p.td}>{it ? <SourceChip source={lineSource({ ...it, id: '', qty: 0 }).source} /> : <span className={p.muted2}>—</span>}</td>
                  <td className={mergeClasses(p.td, p.r)}><Input appearance="outline" className={mergeClasses(p.cellInput, p.unitInput)} size="small" type="number" min={0} value={a.qty} placeholder="0" aria-label={`${cat} units`} onChange={(_, d) => setAddFor(cat, { qty: d.value })} contentAfter={<span className={p.unitSfx}>{it?.unit ?? ''}</span>} /></td>
                  <td className={mergeClasses(p.td, p.r)}><Input appearance="outline" className={p.cellInput} size="small" type="number" min={0} value={a.cost} placeholder="0.00" aria-label={`${cat} cost price`} onChange={(_, d) => setAddFor(cat, { cost: d.value })} /></td>
                  <td className={mergeClasses(p.td, p.r)}><Input appearance="outline" className={p.cellInput} size="small" type="number" min={0} value={a.sell} placeholder="0.00" aria-label={`${cat} selling price`} onChange={(_, d) => setAddFor(cat, { sell: d.value })} /></td>
                  <td className={mergeClasses(p.td, p.r, p.num2, p.muted2)}><span className={p.cellMain}>{it && aQty ? money(aQty * aCost) : '—'}</span></td>
                  <td className={mergeClasses(p.td, p.r, p.num2, p.muted2)}><span className={p.cellMain}>{it && aQty ? money(aQty * aSell) : '—'}</span></td>
                  {it && aQty ? marginCell(aQty * aCost, aQty * aSell) : <td className={mergeClasses(p.td, p.r, p.muted2)}>—</td>}
                  <td className={mergeClasses(p.td, p.c)}>
                  </td>
                </tr>
              )}
              {editable && it && (
                <tr>
                  <td colSpan={9} className={p.addHintTd}>
                    <div className={p.addHint} role="status">
                      <span className={p.pendDot} />
                      <span className={p.addHintText}>
                        {canAdd
                          ? <><b>{it.name}</b> × {aQty} {it.unit} is not in {openProposal?.name ?? 'the draft'} yet. Add it, or press Enter.</>
                          : <>Enter the units and a selling price for <b>{it.name}</b>, then add it.</>}
                      </span>
                      <Button size="small" appearance="subtle" className={p.addHintClear} onClick={() => setAdd((prev) => ({ ...prev, [cat]: blank }))}>Clear</Button>
                      <Button size="small" className={p.addHintBtn} icon={<Plus size={14} />} disabled={!canAdd} onClick={() => addLine(cat)}>Add</Button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className={p.totalRow}>
                  <td className={mergeClasses(p.tf, p.strong)} colSpan={5}>{cat} total</td>
                  <td className={mergeClasses(p.tf, p.r, p.num2, p.strong)}>{money(catCost)}</td>
                  <td className={mergeClasses(p.tf, p.r, p.num2, p.strong)}>{money(catSell)}</td>
                  <td className={mergeClasses(p.tf, p.r, p.num2, p.strong)}>
                    <span className={p.cellMain}>{money(catSell - catCost)}</span>
                    <span className={p.cellSub} style={{ color: catCost ? marginColor((catSell - catCost) / catCost >= MARGIN_FLOOR) : undefined }}>{catCost ? pct((catSell - catCost) / catCost) : ''}</span>
                  </td>
                  {editable && <td className={p.tf} />}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </section>
    );
  };


  return (
    <div className={p.page}>
      <ProposalsPanel
        r={r}
        contract={contract}
        update={update}
        notify={notify}
        reasonGiven={!!(reason.trim() || r.pricing.belowFloorReason)}
        onSubmit={submit}
        onSend={send}
        onEdit={(id, created) => { setEditId(id); setIsNew(!!created); setCatView('All'); setEditing(true); }}
      />


      {/* The open proposal's lines, edited in a side panel */}
      <OverlayDrawer className={p.drawer} position="end" size="large" open={editing && !!openProposal} onOpenChange={(_, d) => { if (!d.open) closeEditor(); }}>
      {openProposal && (<>
      <DrawerHeader className={p.dHead}>
        <DrawerHeaderTitle action={<Button appearance="subtle" aria-label="Close" icon={<X />} onClick={closeEditor} />}>
          <span className={p.editHead}>
            <span className={p.editTag}>{editable ? 'Editing' : 'Lines'}</span>
            <span className={p.editName}>{(() => { const no = `Draft ${openProposal.no}`; return openProposal.name === no ? no : `${no} · ${openProposal.name}`; })()}</span>
          </span>
          <div className={p.dSub}>{side ? `Editing alongside quote ${r.quote.number}: the quote is not changed` : openProposal.note ?? `${r.title} · ${r.site}`}</div>
        </DrawerHeaderTitle>
      </DrawerHeader>
      <DrawerBody className={p.dBody}>
      {/* Varia's pricing help works on this draft: suggested lines and the margin check */}
      <PricingCopilot
        r={er}
        update={update}
        notify={notify}
        onEdit={() => setCatView('All')}
        draft={{
          name: openProposal.name,
          editable,
          onAdd: (fresh) => { setLines([...eLines, ...fresh], `Varia suggested ${fresh.length} line${fresh.length === 1 ? '' : 's'} from the site survey, added to ${openProposal.name}.`); setCatView('All'); },
        }}
      />
      {/* Category switcher: pick what you are pricing; All shows everything for review */}
      <div className={p.catBar} role="tablist" aria-label="Line item category">
        {(['All', ...CATS] as const).map((c) => {
          const ls = c === 'All' ? eLines : eLines.filter((l) => l.cat === c);
          const sell = ls.reduce((n, l) => n + linePrice(l), 0);
          const on = catView === c;
          return (
            <button key={c} type="button" role="tab" aria-selected={on} className={mergeClasses(p.catTab, on && p.catTabOn)} onClick={() => setCatView(c)}>
              <span className={p.catTop}>
                <span className={p.catIcon}>{CAT_ICON[c]}</span>
                <span className={p.catName}>{c}</span>
                <span className={mergeClasses(p.catCount, on && p.catCountOn)}>{ls.length}</span>
              </span>
              <span className={p.catSell}>{ls.length ? formatAED(sell) : c === 'All' ? 'No items yet' : 'Not used'}</span>
            </button>
          );
        })}
      </div>
      {catView === 'All'
        ? (editable ? CATS : CATS.filter((c) => eLines.some((l) => l.cat === c))).map((c) => <Fragment key={c}>{renderTable(c)}</Fragment>)
        : renderTable(catView)}
      {catView === 'All' && !editable && eLines.length === 0 && <div className={p.card}><span className={p.empty}>No line items.</span></div>}

      {/* Totals below both tables */}
      <section className={p.card} aria-label="Quote totals">
        <div className={p.totals}>
          <span className={p.totKey}>Cost total</span><span className={p.totVal}>{formatAED(cost)}</span>
          <span className={p.totKey}>Selling total</span><span className={p.totVal}>{formatAED(value)}</span>
          <span className={p.totKey}>Margin (on cost)</span>
          <span className={p.totVal} style={{ color: value ? marginColor(gmOk) : undefined }}>{formatAED(value - cost)} · {value ? pct(margin) : '—'}</span>
          <span className={p.totKey}>VAT {VAT_RATE * 100}%</span><span className={p.totVal}>{formatAED(value * VAT_RATE)}</span>
          <span className={mergeClasses(p.totKey, p.grand)}>Quote total incl. VAT</span><span className={mergeClasses(p.totVal, p.grand)}>{formatAED(value * (1 + VAT_RATE))}</span>
        </div>
        {value > 0 && !gmOk && (
          <div className={p.floorWarn}>
            <MessageBar intent="warning">
              <MessageBarBody>
                Margin {pct(margin)} is below the {MARGIN_FLOOR * 100}% floor. Raise the selling price, reduce the cost, or give a reason before submitting.
              </MessageBarBody>
            </MessageBar>
            <Field label="Reason for pricing below the margin floor">
              <Textarea appearance="filled-darker" rows={2} disabled={!editable} value={reason} onChange={(_, d) => setReason(d.value)} onBlur={() => reason !== (r.pricing.belowFloorReason ?? '') && update({ pricing: { ...r.pricing, belowFloorReason: reason.trim() || undefined } }, reason.trim() ? `Below-floor reason recorded: ${reason.trim()}` : undefined)} />
            </Field>
          </div>
        )}
      </section>

      </DrawerBody>
      <DrawerFooter className={p.dFoot}>
        <span className={p.dTotal}>
          <span className={p.dTotalVal}>{formatAED(value * (1 + VAT_RATE))}</span>
          <span className={p.dTotalNote}>incl. VAT · {formatAED(value)} before VAT · margin <b style={{ color: value ? marginColor(gmOk) : undefined }}>{value ? pct(margin) : '—'}</b></span>
        </span>
        {(() => { const n = CATS.filter((c) => add[c].code).length; return n > 0 && <span className={p.pendFoot} role="status"><span className={p.pendDot} />{n} picked item{n === 1 ? '' : 's'} not added yet</span>; })()}
        {isNew
          ? <>
              <Button size="large" onClick={discardNew}>Discard</Button>
              <Button size="large" appearance="primary" className={p.dSubmit} onClick={() => { notify('Draft created', `${openProposal.name} is saved. Edit it any time; submit it for approval from its card.`); closeEditor(); }}>Create draft</Button>
            </>
          : <Button size="large" appearance="primary" className={p.dSubmit} onClick={() => { if (editable) notify('Draft saved', openProposal.name); closeEditor(); }}>{editable ? 'Save draft' : 'Close'}</Button>}
      </DrawerFooter>
      </>)}
      </OverlayDrawer>
    </div>
  );
}

// ── Approvals ─────────────────────────────────────────────────────────────────
export function ApprovalsTab({ r, update, notify, embedded }: { r: VariableRequest; update: Update; notify: Notify; embedded?: boolean }) {
  const s = useTabStyles();
  const value = requestValue(r);
  const g2Needed = needsG2(r);
  const all = r.approvals.g1.status === 'Approved' && (!g2Needed || r.approvals.g2.status === 'Approved');
  const { logActivity } = useCrm();

  // Simulation: play the approver answering in Teams. The last approval sends the quote and moves to the PO step.
  const simulate = (gate: 'g1' | 'g2', status: 'Approved' | 'Queried') => {
    const res = approverReply(r, gate, status);
    const [head, ...rest] = res.logs;
    update(res.patch, head);
    rest.forEach((l) => logActivity(r.id, l.type, l.summary, l.actor));
    notify(res.toast, res.body);
  };

  const row = (gate: 'g1' | 'g2', role: string, a: Approval, active: boolean) => {
    const [name] = a.approver.split(' · ');
    return (
      <div className={s.appr}>
        <Avatar name={name} size={24} color="neutral" />
        <div className={s.apprText} style={a.status === 'Queried' ? { flexWrap: 'wrap', whiteSpace: 'normal' } : undefined}>
          <Text size={300} weight="semibold" wrap={false}>{name}</Text>{!embedded && <Caption1 className={s.muted} wrap={false}>· {role}</Caption1>}
          {a.status === 'Queried' && (
            <MessageBar intent="warning" style={{ marginTop: 6 }}>
              <MessageBarBody>Query: “{a.query}”</MessageBarBody>
            </MessageBar>
          )}
        </div>
        <div className={s.apprActs}>
          {a.status === 'Approved' ? (
            <Chip tone="good" dot>Approved {a.decidedOn ? formatDate(a.decidedOn) : ''}</Chip>
          ) : a.status === 'Queried' ? (
            <Button size="small" onClick={() => { update({ approvals: { ...r.approvals, [gate]: { ...a, status: 'Pending', query: undefined } } }, `Query answered by ${PEOPLE.pricing.name}. Ready to approve.`); notify('Query answered'); }}>
              Mark answered
            </Button>
          ) : a.status === 'Pending' && active ? (
            <>
              <Chip tone="warn" dot>Waiting for approval</Chip>
              <Button
                size="small"
                appearance="subtle"
                icon={<RotateCw size={16} />}
                aria-label={`Simulate: ${name} approves`}
                title={`Simulate: ${name} approves`}
                onClick={() => simulate(gate, 'Approved')}
              />
              <Button
                size="small"
                appearance="subtle"
                icon={<MessagesSquare />}
                aria-label={`Nudge ${name} in Teams`}
                title={`Nudge ${name} in Teams`}
                onClick={() => { const res = runReminder(r, gate)!; update({}, { summary: res.summary, type: res.type }); notify(res.toast); }}
              />
            </>
          ) : (
            <Chip tone="neutral">{a.status === 'Not requested' ? 'Not requested' : 'Waiting for site manager'}</Chip>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {!embedded && <div className={s.apprHead}>
        <span>{r.quote.number ? <Mono>{r.quote.number}</Mono> : 'Quote not generated'} · {formatAED(value)} · margin {pct(requestMargin(r))}</span>
        <Chip tone={all ? 'good' : r.approvals.g1.status === 'Not requested' ? 'neutral' : 'warn'} dot>
          {all ? (r.quote.sentOn ? 'Approved and sent' : 'Approved') : r.approvals.g1.status === 'Not requested' ? 'Not submitted' : 'Pending'}
        </Chip>
      </div>}
      <div className={s.chain}>
        <div className={s.appr}>
          <Avatar name={PEOPLE.pricing.name} size={24} color="neutral" />
          <div className={s.apprText}>
            <Text size={300} weight="semibold" wrap={false}>{r.pricing.submittedBy ?? PEOPLE.pricing.name}</Text>{!embedded && <Caption1 className={s.muted} wrap={false} truncate>· {PEOPLE.pricing.title}</Caption1>}
          </div>
          <Chip tone={r.quote.number ? 'good' : 'neutral'} dot={!!r.quote.number}>{r.quote.generatedOn ? `Approved ${formatDate(r.quote.generatedOn)}` : 'Not yet'}</Chip>
        </div>
        {row('g1', 'Site manager', r.approvals.g1, true)}
        {g2Needed && row('g2', 'BD or Commercial', r.approvals.g2, r.approvals.g1.status === 'Approved')}
      </div>
    </>
  );
}
