import { Menu, MenuDivider, MenuGroup, MenuGroupHeader, MenuItem, MenuList, MenuPopover, MenuTrigger, ToolbarButton } from '@fluentui/react-components';
import { Clock, FlaskConical } from 'lucide-react';
import { simGroups, type SimResult } from '../../lib/simulate';
import { useNotify } from '../../lib/toast';
import { useCrm } from '../../state/CrmContext';
import type { Contract, VariableRequest } from '../../types/crm';

/**
 * Demo control: plays the parts of people and systems outside this screen
 * (approvers, the client, Finance, CAFM) and moves the clock forward for SLA timers and reminders.
 */
export function SimulateMenu({ r, contract }: { r?: VariableRequest; contract?: Contract }) {
  const { updateRequest, logActivity, updateContract, shiftClock } = useCrm();
  const notify = useNotify();
  const groups = r ? simGroups(r, contract) : [];

  const apply = (res: SimResult) => {
    if (!r) return;
    const [head, ...rest] = res.logs;
    if (res.contract) updateContract(res.contract.code, res.contract.changes);
    updateRequest(r.id, res.patch, head);
    rest.forEach((l) => logActivity(r.id, l.type, l.summary, l.actor));
    notify(res.toast, res.body);
  };
  const clock = (days: number) => {
    shiftClock(days);
    notify(`Clock moved forward ${days} day${days === 1 ? '' : 's'}`, 'SLA timers and reminders updated', { intent: 'info' });
  };

  return (
    <Menu positioning="below-start">
      <MenuTrigger disableButtonEnhancement>
        <ToolbarButton icon={<FlaskConical size={16} />}>Simulate</ToolbarButton>
      </MenuTrigger>
      <MenuPopover>
        <MenuList>
          {r && groups.length === 0 && <MenuItem disabled>Nothing to simulate at this step</MenuItem>}
          {groups.map((g) => (
            <MenuGroup key={g.title}>
              <MenuGroupHeader>{g.title}</MenuGroupHeader>
              {g.items.map((it) => (
                <MenuItem key={it.id} onClick={() => apply(it.run())}>{it.label}</MenuItem>
              ))}
            </MenuGroup>
          ))}
          {r && <MenuDivider />}
          <MenuGroup>
            <MenuGroupHeader>Time</MenuGroupHeader>
            {[1, 3, 7].map((d) => (
              <MenuItem key={d} icon={<Clock size={16} />} onClick={() => clock(d)}>Move the clock forward {d} day{d === 1 ? '' : 's'}</MenuItem>
            ))}
          </MenuGroup>
        </MenuList>
      </MenuPopover>
    </Menu>
  );
}
