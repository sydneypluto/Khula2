import React from 'react';
import {
  IFarmInputProduct,
  IFarmInputProgramLineInput,
} from 'constants/interfaces';
import {
  Box,
  Card,
  IconButton,
  Tooltip,
  Typography,
} from '@material-ui/core';
import TableContainer from '@material-ui/core/TableContainer';
import Table from '@material-ui/core/Table';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import EditIcon from '@material-ui/icons/Edit';
import CloseIcon from '@material-ui/icons/Close';
import ArrowUpwardIcon from '@material-ui/icons/ArrowUpward';
import ArrowDownwardIcon from '@material-ui/icons/ArrowDownward';
import FileCopyOutlinedIcon from '@material-ui/icons/FileCopyOutlined';

// Font Awesome
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// If you have the Pro version, you can use something like:
// import { faSeedling } from '@fortawesome/pro-solid-svg-icons';
// Or from free solid:
import { faSeedling } from '@fortawesome/pro-solid-svg-icons';

import './ProgramLineTable.scss';

export function ProgramLineTable(props: {
  lines: IFarmInputProgramLineInput[];
  allProducts: IFarmInputProduct[];
  onEdit: (index: number) => void;
  onCopy: (index: number) => void;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}) {
  // If there are no lines, show an empty state instead
  
  if (!props.lines || props.lines.length === 0) {
    return (
      <Box className="empty-lines-container">
        <FontAwesomeIcon icon={faSeedling} className="seedling-icon" />
        <Typography variant="h6" className="empty-heading">
          Build Your Program
        </Typography>
        <Typography variant="body2" className="empty-subheading">
          Get started by adding products to create a tailored program
          for your farmers.
        </Typography>
      </Box>
    );
  }

  return (
    <Card variant="outlined" className="program-line-table-container">
      <TableContainer className="program-line-table">
        <Table aria-label="program line table" size="small">
          <TableHead>
            <TableRow>
              <TableCell>Stage</TableCell>
              <TableCell>Product</TableCell>
              <TableCell>Application Rate</TableCell>
              <TableCell>Per Hectare</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Comments</TableCell>
              <TableCell>{/* actions */}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {props.lines.map((line: IFarmInputProgramLineInput, index) => (
              <ProgramLineItemRow
                key={index}
                lineItem={line}
                allProducts={props.allProducts}
                onEdit={() => props.onEdit(index)}
                onCopy={() => props.onCopy(index)}
                onMoveUp={() => props.onMoveUp(index)}
                onMoveDown={() => props.onMoveDown(index)}
                onRemove={() => props.onRemove(index)}
              />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

function ProgramLineItemRow(props: {
  lineItem: IFarmInputProgramLineInput;
  allProducts: IFarmInputProduct[];
  onEdit: VoidFunction;
  onCopy: VoidFunction;
  onRemove: VoidFunction;
  onMoveUp: VoidFunction;
  onMoveDown: VoidFunction;
}) {
  const { lineItem } = props;

  const findProduct = (id: any) => {
    return props.allProducts?.find((product) => product.id === id);
  };

  return (
    <TableRow className="program-line-table-row">
      <TableCell className="stage">{lineItem.when}</TableCell>
      <TableCell className="product">
        {findProduct(lineItem.productId)?.name}
      </TableCell>
      <TableCell className="applicationRate">
        {lineItem.applicationRate}
        {lineItem.applicationUnit} {lineItem.applicationType}
      </TableCell>
      <TableCell className="applicationTypePerHectare">
        {lineItem.applicationTypePerHectare}
      </TableCell>
      <TableCell className="qty">{lineItem.quantity}</TableCell>
      <TableCell className="comment">{lineItem.comment}</TableCell>
      <TableCell align="right" className="actions">
        <Box className="actions">
          <Tooltip title="Edit" aria-label="Edit">
            <IconButton aria-label="edit" size="small" onClick={props.onEdit}>
              <EditIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Copy" aria-label="Copy">
            <IconButton aria-label="copy" size="small" onClick={props.onCopy}>
              <FileCopyOutlinedIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Move up" aria-label="Move up">
            <IconButton
              aria-label="move up"
              size="small"
              onClick={props.onMoveUp}
            >
              <ArrowUpwardIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Move down" aria-label="Move down">
            <IconButton
              aria-label="move down"
              size="small"
              onClick={props.onMoveDown}
            >
              <ArrowDownwardIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Remove" aria-label="Remove">
            <IconButton
              aria-label="remove"
              size="small"
              onClick={props.onRemove}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
        </Box>
      </TableCell>
    </TableRow>
  );
}
