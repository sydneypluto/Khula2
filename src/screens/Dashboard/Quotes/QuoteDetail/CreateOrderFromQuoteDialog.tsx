import {
  IDeliveryCost,
  IDeliveryLocationInput,
  IDeliveryProductInput,
  IFarmInputQuote,
} from 'constants/interfaces';
import React, {useCallback, useEffect, useState} from 'react';
import {apiCalculateDeliveryCost} from 'constants/Api';
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Paper,
  TextField,
  Typography,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {formattedDepotAddress} from 'screens/Dashboard/Depots/DepotTableSetup';
import {Skeleton} from '@material-ui/lab';
import {_NumberWithSpaces, IlogisticsTypeId} from 'constants/index';

export const CreateOrderFromQuoteDialog = (props: {
  isOpen: boolean;
  quote?: IFarmInputQuote;
  onClose: () => any;
  onConfirm: (
    isVatExempt: boolean,
    logisticsTypeId: IlogisticsTypeId,
    logisticsCost: number,
    contactPersonName?: string,
    contactPersonPhoneNumber?: string,
    deliveryInstructions?: string,
  ) => any;
}) => {
  const [isVatExempt, setIsVatExempt] = useState(false);
  const [logisticsTypeId, setLogisticsTypeId] = useState<IlogisticsTypeId>(1);
  const [logisticsCost, setLogisticsCost] = useState(0);
  const [promotedLogisticsCost, setPromotedLogisticsCost] = useState<number>();
  const [isCalculatingLogistics, setIsCalculatingLogistics] = useState(false);
  const [logisticsErrorMessage, setLogisticsErrorMessage] = useState<string>();
  const [contactPersonName, setContactPersonName] = useState<string>();
  const [contactPersonPhone, setContactPersonPhone] = useState<string>();
  const [deliveryInstructions, setDeliveryInstructions] = useState<string>();

  useEffect(() => {
    setContactPersonName(props.quote?.contactPersonName);
    setContactPersonPhone(props.quote?.contactPersonPhoneNumber);
    setDeliveryInstructions(props.quote?.deliveryInstructions);
    if (props.quote?.logisticsCost)
      setLogisticsTypeId(IlogisticsTypeId.SUPPLIER_CUSTOM);
  }, [props.quote]);

  const quote = props.quote;
  const depot = quote?.depot;
  const farmer = props.quote?.farmer;
  const farm = farmer?.farm;

  const setFreeDeliveryLogisticsCost = useCallback(() => {
    setLogisticsCost(0);
    setPromotedLogisticsCost(undefined);
  }, []);

  const setCustomDeliveryLogisticsCost = useCallback(() => {
    setLogisticsCost(props.quote?.logisticsCost || 0);
    setPromotedLogisticsCost(undefined);
  }, [props.quote]);

  useEffect(() => {
    console.log({
      logisticsCost,
      promotedLogisticsCost,
      logisticsTypeId,
      isCalculatingLogistics,
      logisticsErrorMessage,
      quote,
    });
  }, [logisticsCost, quote]);

  const calculateCourierGuyLogisticsCost = useCallback(() => {
    setIsCalculatingLogistics(true);
    Promise.resolve()
      .then(() => {
        if (!farmer?.address || !farmer?.farm?.latLong)
          throw Error('Farm address not available');
      })
      .then(() => {
        const depotLocation: IDeliveryLocationInput = {
          latitude: depot?.latitude.substring(0, 10) || '',
          longitude: depot?.longitude.substring(0, 10) || '',
        };
        const farmLocation: IDeliveryLocationInput = {
          latitude: farm?.latLong?.split(',')[0].substring(0, 10) || '',
          longitude: farm?.latLong?.split(',')[1].substring(0, 10) || '',
        };
        const products: IDeliveryProductInput[] =
          quote?.lineItems.map((line) => ({
            id: line.product.id,
            quantity: line.quantity,
          })) || [];
        return apiCalculateDeliveryCost(depotLocation, farmLocation, products);
      })
      .then((deliveryCost: IDeliveryCost) => {
        if (!deliveryCost.success) throw new Error(deliveryCost.message);
        if (deliveryCost.originalTotalDeliveryCost) {
          setLogisticsCost(deliveryCost.originalTotalDeliveryCost!);
          setPromotedLogisticsCost(deliveryCost.totalDeliveryCost!);
        } else {
          setLogisticsCost(deliveryCost.totalDeliveryCost!);
          setPromotedLogisticsCost(undefined);
        }
        setLogisticsErrorMessage(undefined);
      })
      .catch((err) => {
        console.warn('Error calculating courier guy logistics cost', err);
        setLogisticsErrorMessage(
          err.message ||
            'Error calculating courier cost. Please try again later.',
        );
      })
      .finally(() => setIsCalculatingLogistics(false));
  }, [props.quote?.farmer]);

  // calculate logistics cost
  useEffect(() => {
    switch (logisticsTypeId) {
      case IlogisticsTypeId.COLLECTION:
      case IlogisticsTypeId.FREE_DELIVERY:
        setFreeDeliveryLogisticsCost();
        return;
      case IlogisticsTypeId.COURIER_GUY_DELIVERY:
        calculateCourierGuyLogisticsCost();
        return;
      case IlogisticsTypeId.SUPPLIER_CUSTOM:
        setCustomDeliveryLogisticsCost();
        return;
      default:
        throw new Error(
          'Unhandled logistics type when calculating logistics cost',
        );
    }
  }, [logisticsTypeId]);

  const logisticsOptions = [
    {id: IlogisticsTypeId.COLLECTION, name: 'Collection'},
    {id: IlogisticsTypeId.FREE_DELIVERY, name: 'Free Delivery'},
    {id: IlogisticsTypeId.COURIER_GUY_DELIVERY, name: 'Courier Guy Delivery'},
    {id: IlogisticsTypeId.SUPPLIER_CUSTOM, name: 'Custom'},
  ];

  return (
    <Dialog
      className="quote-create-order-dialog"
      disableEscapeKeyDown
      open={props.isOpen}
      onClose={props.onClose}
    >
      <DialogTitle className="heading">
        Create Order (Quote {props.quote?.quoteNumber})
      </DialogTitle>
      <DialogContent className="body">
        <Box className={'create-quote-order-form'} marginBottom={2}>
          <LogisticsCostCard
            isLoading={isCalculatingLogistics}
            depotAddress={
              props.quote?.depot
                ? formattedDepotAddress(props.quote.depot)
                : undefined
            }
            farmAddress={props.quote?.farmer.address}
            estimatedCourierCost={logisticsCost}
            promotedCourierCost={promotedLogisticsCost}
            errorMessage={logisticsErrorMessage}
          />
          <Box marginBottom={1} />
          <FormControlLabel
            control={
              <Checkbox
                color="primary"
                onChange={(event, checked) => setIsVatExempt(checked)}
              />
            }
            label={<Typography variant={'body2'}>VAT exempt</Typography>}
          />
          <Box marginBottom={1} />
          <div className="delivery-section">
            <Box marginBottom={2} />
            <Box className="delivery-fields">
              <TextField
                className="input"
                label="Contact Person Name"
                variant="outlined"
                fullWidth
                type="text"
                size="small"
                value={contactPersonName}
                onChange={(event) => setContactPersonName(event.target.value)}
              />
              <Box marginBottom={2} />
              <TextField
                className="input"
                label="Contact Person Phone Number"
                variant="outlined"
                fullWidth
                type="text"
                size="small"
                value={contactPersonPhone}
                onChange={(event) => setContactPersonPhone(event.target.value)}
              />
              <Box marginBottom={2} />
              <TextField
                className="input"
                label="Delivery Instructions"
                variant="outlined"
                fullWidth
                type="text"
                size="small"
                multiline
                value={deliveryInstructions}
                onChange={(event) =>
                  setDeliveryInstructions(event.target.value)
                }
              />
            </Box>
          </div>
          <Box marginBottom={4} />
          <Autocomplete
            disableClearable
            options={logisticsOptions}
            getOptionLabel={(option) => option.name}
            size="small"
            value={logisticsOptions.find(
              (option) => option.id === logisticsTypeId,
            )}
            onChange={(event, value) => setLogisticsTypeId(value?.id)}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Logistics"
                size="small"
                variant="outlined"
              />
            )}
          />
          {logisticsTypeId === IlogisticsTypeId.SUPPLIER_CUSTOM && (
            <>
              <Box marginBottom={2} />
              <TextField
                className="input"
                label="Custom Logistics Cost (R)"
                variant="outlined"
                fullWidth
                type="number"
                size="small"
                value={logisticsCost}
                onChange={(event) =>
                  setLogisticsCost(parseFloat(event.target.value))
                }
              />
            </>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button className="cancel-button" onClick={props.onClose}>
          Cancel
        </Button>
        <Button
          className="accept-button"
          color="primary"
          disabled={
            !logisticsTypeId ||
            isCalculatingLogistics ||
            !!logisticsErrorMessage ||
            isNaN(logisticsCost)
          }
          onClick={() =>
            props.onConfirm(
              isVatExempt,
              logisticsTypeId,
              isNaN(promotedLogisticsCost!)
                ? logisticsCost
                : promotedLogisticsCost!,
              contactPersonName,
              contactPersonPhone,
              deliveryInstructions,
            )
          }
        >
          Create
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const LogisticsCostCard = (props: {
  isLoading: boolean;
  depotAddress?: string;
  farmAddress?: string;
  estimatedCourierCost: number;
  promotedCourierCost?: number;
  errorMessage?: string;
}) => {
  if (props.isLoading) return <Skeleton height={200} variant={'rect'} />;
  const shouldShowPromotedCost =
    !isNaN(props.promotedCourierCost!) &&
    props.promotedCourierCost !== props.estimatedCourierCost;
  return (
    <Paper variant={'outlined'}>
      <Box padding={2}>
        <Box marginBottom={1}>
          <Typography
            variant={'subtitle2'}
            style={{
              fontWeight: 'bold',
              ...(shouldShowPromotedCost && {
                textDecoration: 'line-through',
                textDecorationThickness: 1,
              }),
            }}
          >
            Estimated Courier Cost:{' '}
            {props.errorMessage || isNaN(props.estimatedCourierCost)
              ? ''
              : 'R ' + _NumberWithSpaces(props.estimatedCourierCost)}
          </Typography>
          {shouldShowPromotedCost && (
            <Typography variant={'subtitle2'} style={{fontWeight: 'bold'}}>
              Promoted Courier Cost:{' '}
              {props.errorMessage
                ? ''
                : 'R ' + _NumberWithSpaces(props.promotedCourierCost)}
            </Typography>
          )}
        </Box>
        <Box marginBottom={1}>
          <Typography variant={'body2'}>Depot Address:</Typography>
          <Typography variant={'body2'}>{props.depotAddress}</Typography>
        </Box>
        <Box marginBottom={1}>
          <Typography variant={'body2'}>Farm Address:</Typography>
          <Typography variant={'body2'}>{props.farmAddress}</Typography>
        </Box>
        {props.errorMessage && (
          <Box>
            <Typography variant={'body2'} color={'error'}>
              Error: {props.errorMessage}
            </Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
};
