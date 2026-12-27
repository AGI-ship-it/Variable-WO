/** Demo help: example text in empty fields that Tab fills in. */
import type { KeyboardEvent } from 'react';
import type { VariableRequest } from '../types/crm';

/** Tab in an empty field fills in its example text (without "e.g."); a second Tab moves on. */
export const tabFill = (set: (v: string) => void) => (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  const el = e.currentTarget;
  if (e.key !== 'Tab' || e.shiftKey || el.value || !el.placeholder) return;
  e.preventDefault();
  set(el.placeholder.replace(/^e\.g\.\s*/, ''));
};

/** Example findings by type of work, matched on the lead's title. */
const FINDINGS: [RegExp, string[]][] = [
  [/drain/i, ['Condition: Silt and debris at the grates, standing water at 2 outlets', 'Quantities: 6 roof drain outlets, 2 partly blocked', 'Access: Roof hatch and fixed ladder', 'Safety: Harness needed near the roof edge']],
  [/paint/i, ['Condition: Paint flaking and marked, worst at handrail height', 'Measurements: About 320 m² of wall and 60 m² of ceiling', 'Access: Service lift, work in sections to keep the area open', 'Out-of-hours work: Night work only, after 10 pm']],
  [/light|\bled\b|lamp/i, ['Condition: Fittings failed or flickering, diffusers yellowed', 'Quantities: 24 recessed fittings to replace with LED panels', 'Access: Ceiling at 3 m, mobile tower needed', 'Safety: Isolate the lighting circuit before work']],
  [/valve|leak|pipe/i, ['Condition: Corrosion at the joint with an active leak', 'Quantities: 1 valve, DN150, and 2 m of insulation', 'Access: Ceiling void, access panel on site', 'Safety: Isolate and drain the line before work']],
  [/\bac\b|ahu|chiller|hvac|fan/i, ['Condition: Casing corroded at the base, pipe insulation damaged', 'Quantities: 1 unit affected, nameplate details recorded', 'Access: Plant area, clear route from the loading bay', 'Safety: Electrical isolation and lockout needed']],
  [/bollard/i, ['Condition: Bay edge unprotected, concrete slab sound', 'Quantities: 6 bollards, 4 anchor fixings each', 'Access: Loading bay, close it during work', 'Safety: Check for buried services before drilling']],
  [/barrier/i, ['Condition: Arm bent by vehicle impact, base slab sound', 'Quantities: 1 barrier arm, 4 anchor fixings', 'Access: Ground level, close one lane during work', 'Safety: Barricades and a traffic marshal needed']],
  [/cctv|camera/i, ['Condition: Coverage gaps at the ramps and pay stations', 'Quantities: 8 dome cameras, about 240 m of cable', 'Access: Soffit at 3.2 m, mobile tower needed', 'Permits: Security approval before work starts']],
  [/cladding|fa[çc]ade/i, ['Condition: 1 panel loose, fixings missing on one edge', 'Measurements: Panel 1.2 × 2.4 m at level 9', 'Access: Rope access or cradle from the roof', 'Safety: Barricade the ground below during work']],
  [/floor|tile/i, ['Condition: Tiles lifting with gaps at the joints', 'Measurements: About 20 m² affected', 'Access: Service lift, move equipment before work', 'Out-of-hours work: After closing, 10 pm to 6 am']],
  [/fire stop|penetration|riser/i, ['Condition: Open service penetrations with no fire-rated sealing', 'Quantities: 22 penetrations over 5 levels', 'Access: Riser cupboards, keys from the control room', 'Permits: Permit to work for each riser']],
  [/charger/i, ['Condition: Bays clear, wall mounting possible', 'Quantities: 6 chargers, about 30 m of cable to the nearest DB', 'Access: Basement ramp, 2.2 m height limit', 'Permits: Authority approval for the added load']],
  [/sign/i, ['Condition: Signs sound and reusable, wall marks to make good', 'Quantities: 14 signs to move', 'Access: Ground floor, step ladder only', 'Out-of-hours work: After closing, 10 pm to 6 am']],
  [/nurse call/i, ['Condition: Panels obsolete, existing cabling usable', 'Quantities: 12 bedside panels and 1 nurse station', 'Access: One room at a time, agreed with the ward', 'Permits: Infection control permit before work']],
];
const ANY_WORK = ['Condition: Existing installation worn, replacement needed', 'Measurements: Work area about 20 m²', 'Access: Service lift, clear route to the work area', 'Safety: Permit to work and standard PPE'];

export const exampleFindings = (r: Pick<VariableRequest, 'title'>) => (FINDINGS.find(([re]) => re.test(r.title))?.[1] ?? ANY_WORK).join('\n');

/** An example client PO number, different for each lead. */
export const examplePoNumber = (r: Pick<VariableRequest, 'ref'>) => `45${r.ref.replace(/\D/g, '').slice(-8).padStart(8, '0')}`;
