/* eslint-disable no-invalid-this */
import React, {useEffect, useState, useCallback} from 'react';
import {useHistory} from 'react-router-dom';
import {
  Box,
  Typography,
  CircularProgress,
  TableContainer,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
} from '@material-ui/core';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faPlus, faPenToSquare} from '@fortawesome/pro-regular-svg-icons';

import {_NumberWithSpaces, formatDate} from 'constants/index';
import {IFarmInputProgramInput} from 'appredux/reducers/reducer-programs';
import {apiGetProgramsByFundingApplication} from 'constants/Api';

import './ProgramsTab.scss';

/* ────────────────────────────────────────────────
   Augmented row type
   ────────────────────────────────────────────── */
type ProgramRow = IFarmInputProgramInput & {
  farmName: string;
};

interface ProgramsTabProps {
  applicationId?: number | string;
}

const ProgramsTab: React.FC<ProgramsTabProps> = ({applicationId}) => {
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState<ProgramRow[]>([]);
  const history = useHistory();

  const fetchPrograms = useCallback(async () => {
    if (!applicationId) return;

    setLoading(true);
    try {
      const res = await apiGetProgramsByFundingApplication(applicationId);
      const mapped: ProgramRow[] = res.map((p: any) => ({
        ...p,
        farmName: p.farmer?.farm?.farmName ?? `Farm #${p.farmerId ?? ''}`,
      }));

      /* newest → oldest */
      mapped.sort((a, b) => Number(b.createdDate) - Number(a.createdDate));
      setPrograms(mapped);
    } catch (err) {
      console.error('Error loading programs:', err);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  /* ---------- table helpers ---------- */
  const handleOpenProgram = (id?: number | string) => {
    if (!id) return;
    history.push(`/programs/${id}`);
  };

  /* ---------- render ---------- */
  if (loading) {
    return (
      <Box className="programs-tab-container">
        <CircularProgress size={40} thickness={4} />
      </Box>
    );
  }

  return (
    <Box className="programs-tab-container">
      <Typography variant="h6" gutterBottom>
        Input Programs ({programs.length})
      </Typography>

      <TableContainer component={Paper} className="table-container">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Farm</TableCell>
              <TableCell>Crop</TableCell>
              <TableCell>Type</TableCell>
              <TableCell># Products</TableCell>
              <TableCell>Hectares</TableCell>
              <TableCell>Value</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {programs.map((prog) => {
              const dateStr = (prog.createdDate || '').substring(0, 10);
              const iso = new Date(Number(dateStr) * 1000).toISOString();

              const cropName = prog.produce?.name ?? '';
              const productsCount = prog.lines?.length ?? 0;
              const valueTotal =
                prog.lines?.reduce(
                  (acc, line) =>
                    acc + (line.quantity ?? 0) * (line.product?.price ?? 0),
                  0,
                ) ?? 0;

              const actionLabel = productsCount > 0 ? 'View' : 'Add';
              const actionIcon = productsCount > 0 ? faPenToSquare : faPlus;

              return (
                <TableRow
                  key={prog.id}
                  hover
                  className="clickable-row"
                  onClick={() => handleOpenProgram(prog.id)}
                >
                  <TableCell>{formatDate(iso, 'YYYY-MM-DD')}</TableCell>
                  <TableCell>{prog.farmName}</TableCell>
                  <TableCell>{cropName}</TableCell>
                  <TableCell>{prog.type || ''}</TableCell>
                  <TableCell>{productsCount}</TableCell>
                  <TableCell>{prog.hectares ?? 0}</TableCell>
                  <TableCell>
                    {_NumberWithSpaces(`R ${valueTotal.toFixed(2)}`)}
                  </TableCell>
                  <TableCell>{prog.status || ''}</TableCell>
                  <TableCell>
                    <Button
                      className="table-action-button"
                      onClick={(e) => {
                        e.stopPropagation(); // prevent row click
                        handleOpenProgram(prog.id);
                      }}
                    >
                      <FontAwesomeIcon icon={actionIcon} />
                      {actionLabel}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            {programs.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="no-programs-cell">
                  No programs linked to this application
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default ProgramsTab;
