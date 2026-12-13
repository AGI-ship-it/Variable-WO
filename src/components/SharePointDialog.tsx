import {
  Breadcrumb,
  BreadcrumbButton,
  BreadcrumbDivider,
  BreadcrumbItem,
  Button,
  Caption1,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableCellLayout,
  TableHeader,
  TableHeaderCell,
  TableRow,
  makeStyles,
  tokens,
} from '@fluentui/react-components';
import { FileType, FileSpreadsheet, FileText, FolderOpen } from 'lucide-react';
import { SHAREPOINT_FILES } from '../data/mockM365Data';
import { formatRelative } from '../lib/format';
import type { ReactElement } from 'react';
import type { SharePointFile } from '../types/crm';
import { ds } from '../design/colors';

const FILE_ICON: Record<SharePointFile['kind'], { icon: ReactElement; color: string }> = {
  word: { icon: <FileText />, color: ds.teal600 },
  pdf: { icon: <FileType />, color: ds.orange600 },
  excel: { icon: <FileSpreadsheet />, color: ds.green800 },
};

const useStyles = makeStyles({
  surface: { maxWidth: '760px', width: 'calc(100vw - 32px)' },
  titleRow: { display: 'flex', alignItems: 'center', gap: tokens.spacingHorizontalS },
  spIcon: { color: ds.teal800, fontSize: '22px' },
  breadcrumb: { marginBottom: tokens.spacingVerticalS },
  fileIcon: { fontSize: '20px' },
  muted: { color: tokens.colorNeutralForeground3 },
  tableWrap: { overflowX: 'auto' },
});

interface Props {
  deal: { company: string };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShareFile: (file: SharePointFile) => void;
}

export function SharePointDialog({ deal, open, onOpenChange, onShareFile }: Props) {
  const s = useStyles();
  return (
    <Dialog open={open} onOpenChange={(_, d) => onOpenChange(d.open)}>
      <DialogSurface className={s.surface}>
        <DialogBody>
          <DialogTitle>
            <span className={s.titleRow}>
              <FolderOpen className={s.spIcon} /> SharePoint · Deal Documents
            </span>
          </DialogTitle>
          <DialogContent>
            <Breadcrumb className={s.breadcrumb} size="small" aria-label="SharePoint folder path">
              <BreadcrumbItem><BreadcrumbButton>Contoso Sales</BreadcrumbButton></BreadcrumbItem>
              <BreadcrumbDivider />
              <BreadcrumbItem><BreadcrumbButton>Shared Documents</BreadcrumbButton></BreadcrumbItem>
              <BreadcrumbDivider />
              <BreadcrumbItem><BreadcrumbButton>Deals</BreadcrumbButton></BreadcrumbItem>
              <BreadcrumbDivider />
              <BreadcrumbItem><BreadcrumbButton current>{deal.company}</BreadcrumbButton></BreadcrumbItem>
            </Breadcrumb>
            <div className={s.tableWrap}>
              <Table size="small" aria-label="Files">
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Name</TableHeaderCell>
                    <TableHeaderCell>Modified</TableHeaderCell>
                    <TableHeaderCell>Modified by</TableHeaderCell>
                    <TableHeaderCell>Size</TableHeaderCell>
                    <TableHeaderCell aria-label="Actions" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {SHAREPOINT_FILES.map((f) => (
                    <TableRow key={f.name}>
                      <TableCell>
                        <TableCellLayout media={<span className={s.fileIcon} style={{ color: FILE_ICON[f.kind].color }}>{FILE_ICON[f.kind].icon}</span>}>
                          {f.name}
                        </TableCellLayout>
                      </TableCell>
                      <TableCell><Caption1 className={s.muted}>{formatRelative(f.modifiedAt)}</Caption1></TableCell>
                      <TableCell><Caption1>{f.modifiedBy}</Caption1></TableCell>
                      <TableCell><Caption1 className={s.muted}>{f.size}</Caption1></TableCell>
                      <TableCell>
                        <Button size="small" appearance="subtle" onClick={() => onShareFile(f)}>
                          Log to deal
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </DialogContent>
          <DialogActions>
            <Button appearance="primary" onClick={() => onOpenChange(false)}>Done</Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
}
