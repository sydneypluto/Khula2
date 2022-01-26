import React, {useState} from 'react';
import {Button, CircularProgress, TextField} from '@material-ui/core';
import {NavigationService} from 'services/index';
import {Controller, useForm} from 'react-hook-form';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {IDepot} from 'constants/interfaces';

type DepotInput = {
  name: string;
  contact: string;
  phone: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
};

export default function AddOrUpdateDepot(props: {depot?: IDepot}) {
  const [depot, setDepot] = useState(props.depot);
  const [isLoading, setIsLoading] = useState(false);
  const [
    hasSuccessfullyCreatedDepot,
    setHasSuccessfullyCreatedDepot,
  ] = useState(false);

  const isAdding = !props.depot;
  const isUpdating = !isAdding;

  const handleSubmit = (depot: DepotInput) => {
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 2000))
      .then(() => isAdding && console.log('adding depot'))
      .then(() => isUpdating && console.log('updating depot'))
      .then(() => console.log({depot}))
      .then(() => setHasSuccessfullyCreatedDepot(true))
      .catch((err) => {
        alert('Failed to update depot at the moment. Please try again later');
        console.error('Failed to add depot', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const handleCancel = () => {
    raTOGGLESIDEPANEL(false, null);
  };

  if (hasSuccessfullyCreatedDepot) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">
                {isAdding
                  ? 'Depot added successfully'
                  : 'Depot updated successfully'}
              </div>
            </div>
            <div className="btn-container">
              {isAdding && (
                <Button
                  className="primary-btn alt-button"
                  type="submit"
                  variant="outlined"
                  disabled={isLoading}
                  onClick={() => {
                    setDepot(undefined);
                    setHasSuccessfullyCreatedDepot(false);
                  }}
                >
                  Add another depot
                </Button>
              )}
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => {
                  raTOGGLESIDEPANEL(false, null);
                  NavigationService.navigate('/');
                  setTimeout(() => NavigationService.navigate('/depots'), 50);
                }}
              >
                View Depots
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <DepotForm
      depot={depot}
      isLoading={isLoading}
      submitButtonTitle={isAdding ? 'Add Depot' : 'Update Depot'}
      onSubmit={handleSubmit}
      cancelButtonTitle={'Cancel'}
      onCancel={handleCancel}
    />
  );
}

export function DepotForm(props: {
  depot?: IDepot;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (depot: IDepot) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
}) {
  // https://levelup.gitconnected.com/using-react-hook-form-with-material-ui-components-ba42ace9507a
  const {handleSubmit, control} = useForm<IDepot>({
    defaultValues: props?.depot,
  });

  return (
    <div className="generic-form-container">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Controller
            name="name"
            control={control}
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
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
            name="address1"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Address Line 1"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Address line 1 required',
            }}
          />
          <Controller
            name="address2"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Address Line 2"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Address line 2 required',
            }}
          />
          <Controller
            name="address3"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Address Line 3"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
            rules={{
              required: 'Address line 3 required',
            }}
          />
          <Controller
            name="address4"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Address Line 4"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
          />
          <Controller
            name="address5"
            control={control}
            defaultValue=""
            render={({field: {onChange, value}, fieldState: {error}}) => (
              <TextField
                className="input"
                label="Address Line 5"
                variant="outlined"
                value={value}
                onChange={onChange}
                error={!!error}
                helperText={error ? error.message : null}
                disabled={props.isLoading}
              />
            )}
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
