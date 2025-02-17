import {
  IFarmInputProduct,
  IFarmInputProgramLineInput,
} from 'constants/interfaces';
import React, {Fragment} from 'react';
import {Box, Card, IconButton, Tooltip, Typography} from '@material-ui/core';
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

export function ProgramLineTable(props: {
  lines: IFarmInputProgramLineInput[];
  allProducts: IFarmInputProduct[];
  onEdit: (index: number) => void;
  onCopy: (index: number) => void;
  onRemove: (index: number) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}) {
  return (
    <>
      <Card variant="outlined" className="program-line-table-container">
        <TableContainer className="program-line-table">
          <Table
            className="program-line-table"
            aria-label="program line table"
            size="small"
          >
            <TableHead>
              <TableRow>
                <TableCell>Stage</TableCell>
                <TableCell>Product</TableCell>
                <TableCell>Application Rate</TableCell>
                <TableCell>Per Hectare</TableCell>
                <TableCell>Qty</TableCell>
                <TableCell>Comments</TableCell>
                <TableCell>{/* actions*/}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {props.lines.map((line: IFarmInputProgramLineInput, index) => {
                return (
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
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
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
  const {lineItem} = props;

  const findProduct = (id: any) => {
    return props.allProducts?.find((product) => product.id == id);
  };

  return (
    <TableRow className="program-line-table-row">
      <TableCell className="stage">
        <Typography variant="body2" color="textSecondary">
          {lineItem.when}
        </Typography>
      </TableCell>
      <TableCell className="product">
        <Typography variant="body2" color="textSecondary">
          {findProduct(lineItem.productId)?.name}
        </Typography>
      </TableCell>
      <TableCell className="applicationRate">
        <Typography variant="body2" color="textSecondary">
          {lineItem.applicationRate}
          {lineItem.applicationUnit} {lineItem.applicationType}
        </Typography>
      </TableCell>
      <TableCell className="applicationTypePerHectare">
        <Typography variant="body2" color="textSecondary">
          {lineItem.applicationTypePerHectare}
        </Typography>
      </TableCell>
      <TableCell className="qty">
        <Typography variant="body2" color="textSecondary">
          {lineItem.quantity}
        </Typography>
      </TableCell>
      <TableCell className="comment">
        <Typography variant="body2" color="textSecondary">
          {lineItem.comment}
        </Typography>
      </TableCell>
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
