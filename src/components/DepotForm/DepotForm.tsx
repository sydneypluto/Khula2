import {IDepot, IRegion, ISupplierUserProfile} from 'constants/interfaces';
import {Controller, useForm} from 'react-hook-form';
import {
  Button,
  Checkbox,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  TextField,
} from '@material-ui/core';
import React from 'react';
import {GOOGLE_API_KEY} from 'constants/index';
import GooglePlacesLocationSearch from 'components/GooglePlacesLocationSearch/GooglePlacesLocationSearch';
import {formattedDepotAddress} from 'screens/Dashboard/Depots/DepotTableSetup';

export function DepotForm(props: {
  user?: ISupplierUserProfile;
  depot?: IDepot;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (depot: IDepot) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  type Submission = IDepot & {
    region: IRegion;
  };

  const defaultRegion: IRegion | undefined = props.depot
    ? {
        address: formattedDepotAddress(props.depot),
        latlong: props.depot?.latitude + ',' + props.depot.longitude,
        province: '',
        country: '',
      }
    : undefined;

  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<Submission>({
    defaultValues: {
      ...props?.depot,
      ...(props.depot && {
        region: defaultRegion,
      }),
    },
  });

  const onSubmit = (data: Submission) => {
    const addressParts = data.region.address
      .split(',')
      .map((line) => line.trim());
    const latitude = data.region.latlong.split(',')[0].substr(0, 10);
    const longitude = data.region.latlong.split(',')[1].substr(0, 10);

    const depot: IDepot = {
      // @ts-ignore
      nulandisId: 0,
      // @ts-ignore
      code: data.name.substr(0, 5),
      brandId: props.user?.brand?.id,
      ...data,
      // @ts-ignore
      region: undefined,
      address1: addressParts[0],
      address2: addressParts[1],
      address3: addressParts[2] || '',
      address4: addressParts[3] || '',
      address5: addressParts[4] || '',
      latitude,
      longitude,
    };
    props.onSubmit(depot);
  };

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="isActive"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <FormControlLabel
                control={
                  <Checkbox
                    color="primary"
                    checked={value}
                    onChange={(event) => onChange(event.target.checked)}
                  />
                }
                label="Active"
              />
            )}
          />
          <Controller
            name="name"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                autoFocus
                className="input"
                label="Name"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Name required',
            }}
          />
          <Controller
            name="contact"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Contact Full Name"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Contact full name required',
            }}
          />
          <Controller
            name="phone"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Contact Phone"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Contact phone required',
            }}
          />
          <Controller
            name="region"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <FormControl error={!!error}>
                <GooglePlacesLocationSearch
                  placeholder="Address"
                  queryCountries={['za']}
                  stylesInput={{height: 46, marginLeft: 0}}
                  googleApiKey={GOOGLE_API_KEY}
                  value={value?.address}
                  onSelect={(region: IRegion) => onChange(region)}
                  onCleared={() => onChange(undefined)}
                />
                {error && <FormHelperText>{error.message}</FormHelperText>}
              </FormControl>
            )}
            rules={{
              required: 'Address required',
            }}
          />
          <div className="btns row" style={{marginTop: '1rem'}}>
            {props.cancelButtonTitle && (
              <Button
                className={'secondary-btn'}
                variant="outlined"
                onClick={props.onCancel}
                disabled={props.isLoading}
              >
                {props.cancelButtonTitle}
              </Button>
            )}
            <Button
              className={'primary-btn'}
              type="submit"
              variant="outlined"
              color="primary"
              disabled={props.isLoading}
            >
              {props.isLoading ? (
                <CircularProgress color={'primary'} size={24} thickness={6} />
              ) : (
                props.submitButtonTitle
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
