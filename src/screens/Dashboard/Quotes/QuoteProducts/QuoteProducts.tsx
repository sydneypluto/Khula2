import {
  IFarmInputProduct,
  IFarmInputQuote,
  IFarmInputQuoteLineItem,
} from 'constants/interfaces';
import React, {useState} from 'react';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from '@material-ui/core';
import EditIcon from '@material-ui/icons/Edit';
import CloseIcon from '@material-ui/icons/Close';
import CheckIcon from '@material-ui/icons/Check';
import TableContainer from '@material-ui/core/TableContainer';
import Table from '@material-ui/core/Table';
import TableHead from '@material-ui/core/TableHead';
import TableRow from '@material-ui/core/TableRow';
import TableCell from '@material-ui/core/TableCell';
import TableBody from '@material-ui/core/TableBody';
import {_NumberWithSpaces} from 'constants/index';
import AddIcon from '@material-ui/icons/Add';
import DeleteIcon from '@material-ui/icons/Delete';
import SaveIcon from '@material-ui/icons/Save';
import {Skeleton} from '@material-ui/lab';

export function QuoteProductInfo(props: {
  isLoading?: boolean;
  quote?: IFarmInputQuote;
  allInputProducts: IFarmInputProduct[];
  onLineItemUpdate: (lineItem: IFarmInputQuoteLineItem) => any;
  onLineItemAdd: (lineItem: IFarmInputQuoteLineItem) => any;
  onLineItemRemove: (lineItemId: number) => any;
  onSubmitQuote: () => any;
  isSubmittingQuote: boolean;
  isCreating?: boolean;
}) {
  if (props.isLoading)
    return <Skeleton variant="rect" height={300} style={{borderRadius: 8}} />;
  if (!props.quote) return null;
  return (
    <QuoteProductsTable
      quote={props.quote}
      allInputProducts={props.allInputProducts}
      onEdit={(lineItem) => props.onLineItemUpdate(lineItem)}
      onAdd={(lineItem) => props.onLineItemAdd(lineItem)}
      onRemove={(lineItemId) => props.onLineItemRemove(lineItemId)}
      onSubmit={() => props.onSubmitQuote()}
      isSubmittingQuote={props.isSubmittingQuote}
      isCreating={props.isCreating}
    />
  );
}

function QuoteProductsTable(props: {
  quote: IFarmInputQuote;
  allInputProducts: IFarmInputProduct[];
  onEdit: (lineItem: IFarmInputQuoteLineItem) => any;
  onAdd: (lineItem: IFarmInputQuoteLineItem) => any;
  onRemove: (lineItemId: number) => any;
  onSubmit: () => any;
  isSubmittingQuote: boolean;
  isCreating?: boolean;
}) {
  const [lineItems, setLineItems] = useState<IFarmInputQuoteLineItem[]>(
    props.quote.lineItems.map((lineItem) => ({...lineItem})),
  );
  const [editIndex, setEditIndex] = useState(-1);
  const [newProduct, setNewProduct] = useState<IFarmInputProduct | undefined>();
  const [newQty, setNewQty] = useState<number | undefined>();
  const [newPrice, setNewPrice] = useState<number | undefined>();
  const [
    removeConfirmationIsOpen,
    setRemoveConfirmationIsOpen,
  ] = useState<boolean>(false);
  const [confirmRemoveIndex, setConfirmRemoveIndex] = useState(-1);
  const lineItemInputIds = lineItems.map((item) => item.product.id);
  const isEditing = editIndex > -1;
  const isAdding = editIndex === lineItems.length;
  const currLineItems = cloneLineItems();
  const canEdit =
    props.quote.state !== 'REJECTED' && props.quote.state !== 'ACCEPTED';

  if (isAdding) {
    const addingLineItem: IFarmInputQuoteLineItem = {
      id: Math.max(0, ...lineItems.map((lineItem) => lineItem.id)) + 1,
      retailPrice: newProduct!.price,
      price: newPrice!,
      originalQuantity: newQty!,
      quantity: newQty!,
      product: newProduct!,
    };
    currLineItems.push(addingLineItem);
  }

  function getTotal() {
    const sumReducer = (sum: number, lineItem: IFarmInputQuoteLineItem) =>
      sum + lineItem.price * lineItem.quantity;
    let total = lineItems.reduce(sumReducer, 0);
    const isUpdating = editIndex < lineItems.length;
    if (editIndex > -1 && isUpdating) {
      const oldOrder = lineItems[editIndex];
      total -= oldOrder.price * oldOrder.quantity;
    }
    if (newPrice && newQty) {
      total += newPrice * newQty;
    }
    return total;
  }
  const total = getTotal();

  function toggleOrderEdit(orderIndex: number) {
    setEditIndex(orderIndex);
    setNewProduct(lineItems[orderIndex].product);
    setNewPrice(lineItems[orderIndex].price);
    setNewQty(lineItems[orderIndex].quantity);
  }

  function cancelOrderEdit() {
    setEditIndex(-1);
    setNewProduct(undefined);
    setNewPrice(undefined);
    setNewQty(undefined);
  }

  function addLineItem() {
    const defaultProduct = props.allInputProducts.filter(
      (input) => !lineItemInputIds.includes(input.id),
    )[0];
    setEditIndex(lineItems.length);
    setNewProduct(defaultProduct);
    setNewPrice(defaultProduct.price);
    setNewQty(1);
  }

  function updateQty(orderIndex: number, qty: number) {
    setNewQty(qty);
  }

  function updatePrice(lineItemIndex: number, price: string) {
    const roundedPrice = Number(Number(price).toFixed(2));
    roundedPrice
      ? setNewPrice(roundedPrice)
      : setNewPrice(lineItems[lineItemIndex].price);
  }

  function updateProduct(lineItemIndex: number, product: IFarmInputProduct) {
    setNewProduct(product);
    setNewQty(1);
    setNewPrice(product.price);
  }

  function submitLine() {
    const updatedLineItems = cloneLineItems();
    const isUpdate = editIndex < lineItems.length;
    if (isUpdate) {
      updatedLineItems[editIndex].product = newProduct!;
      updatedLineItems[editIndex].price = newPrice!;
      updatedLineItems[editIndex].quantity = newQty!;
      props.onEdit(updatedLineItems[editIndex]);
    } else {
      const newLineItem: IFarmInputQuoteLineItem = {
        id: Math.max(0, ...lineItems.map((lineItem) => lineItem.id)) + 1,
        retailPrice: newProduct!.price,
        price: newPrice!,
        originalQuantity: newQty!,
        quantity: newQty!,
        product: newProduct!,
      };
      updatedLineItems.push(newLineItem);
      props.onAdd(newLineItem);
    }

    setLineItems(updatedLineItems);
    cancelOrderEdit();
  }

  function submitQuote() {
    props.onSubmit();
  }

  function onConfirmRemove(lineItemIndex: number) {
    setRemoveConfirmationIsOpen(true);
    setConfirmRemoveIndex(lineItemIndex);
  }

  function handleCancelRemove() {
    setRemoveConfirmationIsOpen(false);
    setConfirmRemoveIndex(-1);
  }

  function onRemove() {
    const lineItemId = lineItems[confirmRemoveIndex].id;
    const updatedLineItems = cloneLineItems().filter(
      (item, index) => index !== confirmRemoveIndex,
    );
    setLineItems(updatedLineItems);
    props.onRemove(lineItemId);
    handleCancelRemove();
  }

  function cloneLineItems(): IFarmInputQuoteLineItem[] {
    const lineItemsClone = lineItems.map((lineItem) => ({...lineItem}));
    lineItemsClone.forEach((order) => (order.product = {...order.product}));
    return lineItemsClone;
  }

  return (
    <>
      {!props.isCreating && (
        <Box className="order-products-table-container-2 header-row">
          <Chip label={props.quote.formattedState} variant="outlined" />
          {canEdit && !props.isSubmittingQuote && (
            <Button
              variant="outlined"
              startIcon={<SaveIcon />}
              onClick={() => submitQuote()}
              size="small"
              color={'primary'}
            >
              Submit Quote
            </Button>
          )}
          {props.isSubmittingQuote && <CircularProgress size={20} />}
        </Box>
      )}
      <Card variant="outlined" className="order-products-table-container-2">
        <TableContainer className="order-products-table">
          <Table
            className="order-products-table"
            aria-label="order products table"
            size="small"
          >
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell align="right">Retail&nbsp;(R)</TableCell>
                <TableCell align="right">Unit&nbsp;(R)</TableCell>
                <TableCell align="right">Qty</TableCell>
                <TableCell align="right">Total&nbsp;(R)</TableCell>
                {/* icons*/}
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {currLineItems.map(
                (lineItem: IFarmInputQuoteLineItem, index: number) => (
                  <TableRow className="order-product-row" key={lineItem.id}>
                    <TableCell className="order-product-name">
                      {editIndex === index && isAdding ? (
                        <Autocomplete
                          id="inputs"
                          disableClearable
                          options={props.allInputProducts.filter(
                            (input) => !lineItemInputIds.includes(input.id),
                          )}
                          getOptionLabel={(product: IFarmInputProduct) =>
                            product.name
                          }
                          getOptionSelected={(option) =>
                            option.id === newProduct?.id
                          }
                          size="small"
                          value={newProduct}
                          onChange={(event, value) =>
                            updateProduct(index, value)
                          }
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        />
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          {lineItem.product.name}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="textSecondary">
                        {lineItem.product.price}
                      </Typography>
                    </TableCell>
                    <TableCell className="order-product-price" align="right">
                      {editIndex === index ? (
                        <TextField
                          size="small"
                          value={newPrice}
                          type="text"
                          InputProps={{inputProps: {min: 1}}}
                          variant="outlined"
                          onChange={(event) =>
                            updatePrice(index, event.target.value)
                          }
                        />
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          {lineItem.price}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell className="order-product-qty" align="right">
                      {editIndex === index ? (
                        <TextField
                          size="small"
                          value={newQty}
                          type="number"
                          InputProps={{inputProps: {min: 1}}}
                          variant="outlined"
                          onChange={(event) =>
                            updateQty(index, parseInt(event.target.value))
                          }
                        />
                      ) : (
                        <Typography variant="body2" color="textSecondary">
                          {lineItem.quantity}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" color="textSecondary">
                        {_NumberWithSpaces(
                          editIndex === index
                            ? newPrice! * newQty!
                            : lineItem.price * lineItem.quantity,
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      {canEdit && editIndex !== index && !isEditing && (
                        <>
                          <Tooltip title="Edit" aria-label="edit">
                            <IconButton
                              aria-label="edit"
                              size="small"
                              onClick={() => toggleOrderEdit(index)}
                            >
                              <EditIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Remove" aria-label="remove">
                            <IconButton
                              aria-label="remove"
                              size="small"
                              onClick={() => onConfirmRemove(index)}
                            >
                              <DeleteIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                      {editIndex === index && (
                        <>
                          <Tooltip title="Save" aria-label="save">
                            <IconButton
                              aria-label="save"
                              size="small"
                              onClick={submitLine}
                            >
                              <CheckIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Cancel" aria-label="cancel">
                            <IconButton
                              aria-label="cancel"
                              size="small"
                              onClick={cancelOrderEdit}
                            >
                              <CloseIcon fontSize="inherit" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                    </TableCell>
                  </TableRow>
                ),
              )}
              <TableRow>
                <TableCell />
                <TableCell />
                <TableCell />
                <TableCell colSpan={2} className="total" align="right">
                  {_NumberWithSpaces(total)}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
        {canEdit && !isEditing && (
          <Box
            className="order-product-row"
            m={1}
            display="flex"
            justifyContent="center"
          >
            <Button
              size="small"
              className="primary-button"
              startIcon={<AddIcon />}
              onClick={() => addLineItem()}
              color={'primary'}
            >
              Add Line Item
            </Button>
          </Box>
        )}
        <Dialog
          className="quote-line-item-remove-confirmation-dialog"
          disableEscapeKeyDown
          open={removeConfirmationIsOpen}
          onClose={() => handleCancelRemove()}
        >
          <DialogTitle className="heading">Remove Line Item</DialogTitle>
          <DialogContent className="body">
            Are you sure you want to remove the line item from the quote?
          </DialogContent>
          <DialogActions>
            <Button
              className="cancel-button"
              onClick={() => handleCancelRemove()}
            >
              Cancel
            </Button>
            <Button className="accept-button" onClick={() => onRemove()}>
              Remove
            </Button>
          </DialogActions>
        </Dialog>
      </Card>
    </>
  );
}
