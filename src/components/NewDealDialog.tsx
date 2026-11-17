import {
  Button,
  Combobox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Dropdown,
  Field,
  Input,
  Option,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { useMemo, useState, type FormEvent } from 'react';
import { CURRENT_USER } from '../data/mockM365Data';
import { useCrm } from '../state/CrmContext';
import { DEAL_STAGES, type Deal, type DealStage } from '../types/crm';

const useStyles = makeStyles({
  surface: { maxWidth: '560px', width: 'calc(100vw - 32px)' },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: tokens.spacingVerticalM,
    '@media (max-width: 520px)': { gridTemplateColumns: '1fr' },
  },
  full: { gridColumn: '1 / -1' },
});

const defaultClose = () => {
  const d = new Date();
  d.setDate(d.getDate() + 45);
  return d.toISOString().slice(0, 10);
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (deal: Deal) => void;
}

export function NewDealDialog({ open, onOpenChange, onCreated }: Props) {
  const s = useStyles();
  const { contacts, addDeal } = useCrm();
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState<DealStage>('New Lead');
  const [closeDate, setCloseDate] = useState(defaultClose);
  const [submitted, setSubmitted] = useState(false);

  const companies = useMemo(() => [...new Set(contacts.map((c) => c.company))].sort(), [contacts]);
  const companyContacts = contacts.filter((c) => c.company === company);

  const reset = () => {
    setTitle(''); setCompany(''); setContactName(''); setContactEmail('');
    setValue(''); setStage('New Lead'); setCloseDate(defaultClose()); setSubmitted(false);
  };

  const numericValue = Number(value);
  const errors = {
    title: !title.trim() ? 'Deal title is required' : undefined,
    company: !company.trim() ? 'Company is required' : undefined,
    value: !value || !(numericValue > 0) ? 'Enter a value greater than 0' : undefined,
    contactEmail: contactEmail && !/^\S+@\S+\.\S+$/.test(contactEmail) ? 'Enter a valid email' : undefined,
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors) return;
    const deal = addDeal({
      title: title.trim(),
      company: company.trim(),
      contactName: contactName.trim() || 'TBD',
      contactEmail: contactEmail.trim(),
      value: Math.round(numericValue),
      stage,
      closeDate,
      owner: CURRENT_USER.name,
    });
    reset();
    onCreated(deal);
  };

  const close = () => { reset(); onOpenChange(false); };

  return (
    <Dialog open={open} onOpenChange={(_, d) => (d.open ? onOpenChange(true) : close())}>
      <DialogSurface className={s.surface}>
        <form onSubmit={submit} noValidate>
          <DialogBody>
            <DialogTitle>New deal</DialogTitle>
            <DialogContent>
              <div className={s.grid}>
                <Field className={s.full} label="Deal title" required validationMessage={submitted ? errors.title : undefined}>
                  <Input value={title} onChange={(_, d) => setTitle(d.value)} placeholder="e.g. Microsoft 365 E5 Upgrade" />
                </Field>
                <Field label="Company" required validationMessage={submitted ? errors.company : undefined}>
                  <Combobox
                    freeform
                    placeholder="Select or type"
                    value={company}
                    onInput={(e) => setCompany((e.target as HTMLInputElement).value)}
                    onOptionSelect={(_, d) => {
                      setCompany(d.optionText ?? '');
                      setContactName(''); setContactEmail('');
                    }}
                  >
                    {companies.map((c) => <Option key={c}>{c}</Option>)}
                  </Combobox>
                </Field>
                <Field label="Primary contact">
                  {companyContacts.length > 0 ? (
                    <Dropdown
                      placeholder="Select contact"
                      value={contactName}
                      selectedOptions={contactName ? [contactName] : []}
                      onOptionSelect={(_, d) => {
                        const c = companyContacts.find((x) => x.name === d.optionValue);
                        setContactName(c?.name ?? ''); setContactEmail(c?.email ?? '');
                      }}
                    >
                      {companyContacts.map((c) => <Option key={c.id} value={c.name} text={c.name}>{c.name} · {c.role}</Option>)}
                    </Dropdown>
                  ) : (
                    <Input value={contactName} onChange={(_, d) => setContactName(d.value)} placeholder="Full name" />
                  )}
                </Field>
                <Field className={s.full} label="Contact email" validationMessage={submitted ? errors.contactEmail : undefined}>
                  <Input type="email" value={contactEmail} onChange={(_, d) => setContactEmail(d.value)} placeholder="name@company.com" />
                </Field>
                <Field label="Value (USD)" required validationMessage={submitted ? errors.value : undefined}>
                  <Input type="number" min={0} step={500} contentBefore="$" value={value} onChange={(_, d) => setValue(d.value)} placeholder="50000" />
                </Field>
                <Field label="Expected close">
                  <Input type="date" value={closeDate} onChange={(_, d) => setCloseDate(d.value)} />
                </Field>
                <Field className={s.full} label="Stage">
                  <Dropdown value={stage} selectedOptions={[stage]} onOptionSelect={(_, d) => setStage(d.optionValue as DealStage)}>
                    {DEAL_STAGES.map((st) => <Option key={st} value={st}>{st}</Option>)}
                  </Dropdown>
                </Field>
              </div>
            </DialogContent>
            <DialogActions>
              <Button appearance="secondary" onClick={close}>Cancel</Button>
              <Button appearance="primary" type="submit">Create deal</Button>
            </DialogActions>
          </DialogBody>
        </form>
      </DialogSurface>
    </Dialog>
  );
}
