import React, {useEffect, useRef} from 'react';
import {Controller, useForm, useWatch} from 'react-hook-form';
import {
  Button,
  Grid,
  TextField,
  CircularProgress,
  Typography,
  FormHelperText,
  FormControl,
} from '@material-ui/core';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {IGenericType, IFdOperatingCost} from 'constants/interfaces';
import {ToggleButton, ToggleButtonGroup} from '@material-ui/lab';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const QUARTERS: Quarter[] = ['Q1', 'Q2', 'Q3', 'Q4'];

type Quarter = 'Q1' | 'Q2' | 'Q3' | 'Q4';

type Frequency = 'once-off' | 'monthly' | 'quarterly';

export type Submission = {
  id?: number;
  expenseId: number;
  total: number;
  year: number;
  frequency: Frequency;
  months: string[];
  quarters: Quarter[];
};

const selectedButtonBg = '#acecce';
const selectedButtonColor = '#013333';

export function FdOperatingCostForm(props: {
  operatingCost?: IFdOperatingCost;
  allExpenses: IGenericType[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (operatingCost: Submission) => any;
  cancelButtonTitle?: string;
  onCancel?: () => any;
  readonly?: boolean;
}) {
  const isFirstRender = useRef(true);

  const monthlyCosts = props.operatingCost
    ? JSON.parse(props.operatingCost?.monthlyCosts)
    : {};

  const {
    handleSubmit,
    control,
    setValue,
    formState: {errors},
    clearErrors,
  } = useForm<Submission>({
    defaultValues: {
      id: props.operatingCost?.id
        ? parseInt(props.operatingCost.id)
        : undefined,
      year: 2025,
      expenseId: props.operatingCost?.expense?.id,
      frequency: monthlyCosts.frequency || 'once-off',
      total: monthlyCosts.total,
      months:
        monthlyCosts.months || monthlyCosts.month ? [monthlyCosts.month] : [],
      quarters: monthlyCosts.quarters,
    },
  });

  const frequency = useWatch({control, name: 'frequency'});

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setValue('months', []);
    setValue('quarters', []);
    clearErrors(['months', 'quarters']);
  }, [frequency, setValue, clearErrors]);

  const onSubmit = (submission: Submission) => {
    props.onSubmit({
      ...submission,
    });
  };

  // Helper for months/quarters validation
  const getMonthsRequired = () =>
    frequency === 'once-off' || frequency === 'monthly';
  const getQuartersRequired = () => frequency === 'quarterly';

  return (
    <div className="generic-form-container operating-cost-form">
      <div className="form-container" style={{width: '100%'}}>
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                General Information
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="expenseId"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <Autocomplete
                    options={props.allExpenses}
                    getOptionLabel={(option: IGenericType) =>
                      option?.name || ''
                    }
                    value={props.allExpenses.find(
                      (expense) => expense.id == value,
                    )}
                    onChange={(_, newValue) =>
                      onChange(newValue?.id || undefined)
                    }
                    disabled={props.readonly || props.isLoading}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Expense"
                        variant="outlined"
                        fullWidth
                        error={!!error}
                        helperText={error ? error.message : null}
                      />
                    )}
                  />
                )}
                rules={{required: 'Expense is required'}}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="total"
                control={control}
                render={({field: {onChange, value}, fieldState: {error}}) => (
                  <TextField
                    className="input"
                    label="Expenses Total (Rands)"
                    variant="outlined"
                    fullWidth
                    type="number"
                    InputProps={{inputProps: {min: 0.01, step: 0.01}}}
                    value={value}
                    onChange={(value) =>
                      onChange(parseFloat(value.target.value) || '')
                    }
                    error={!!error}
                    helperText={error ? error.message : null}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
                rules={{required: 'Expenses Total required'}}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="frequency"
                control={control}
                render={({field: {onChange, value}}) => (
                  <FormControl component="fieldset" error={!!errors.frequency}>
                    <Typography variant="subtitle2" gutterBottom>
                      Frequency
                    </Typography>
                    <ToggleButtonGroup
                      color="primary"
                      size="small"
                      value={value}
                      exclusive
                      onChange={(_, newValue) => {
                        if (newValue) {
                          onChange(newValue);
                        }
                      }}
                      aria-label="frequency"
                      // disabled={props.readonly || props.isLoading}
                    >
                      <ToggleButton
                        value="once-off"
                        aria-label="once-off"
                        style={{
                          backgroundColor:
                            value === 'once-off' ? selectedButtonBg : 'inherit',
                          color:
                            value === 'once-off'
                              ? selectedButtonColor
                              : 'inherit',
                        }}
                      >
                        Once-off
                      </ToggleButton>
                      <ToggleButton
                        value="monthly"
                        aria-label="monthly"
                        style={{
                          backgroundColor:
                            value === 'monthly' ? selectedButtonBg : 'inherit',
                          color:
                            value === 'monthly'
                              ? selectedButtonColor
                              : 'inherit',
                        }}
                      >
                        Monthly
                      </ToggleButton>
                      <ToggleButton
                        value="quarterly"
                        aria-label="quarterly"
                        style={{
                          backgroundColor:
                            value === 'quarterly'
                              ? selectedButtonBg
                              : 'inherit',
                          color:
                            value === 'quarterly'
                              ? selectedButtonColor
                              : 'inherit',
                        }}
                      >
                        Quarterly
                      </ToggleButton>
                    </ToggleButtonGroup>
                    {errors.frequency && (
                      <FormHelperText>
                        {errors.frequency.message}
                      </FormHelperText>
                    )}
                  </FormControl>
                )}
                rules={{required: 'Frequency is required'}}
              />
            </Grid>
            {/* Conditional fields for months/quarters */}
            {frequency === 'once-off' && (
              <Grid item xs={12}>
                <Controller
                  name="months"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      options={MONTHS}
                      getOptionLabel={(option) => option}
                      value={value[0] || null}
                      onChange={(_, newValue) =>
                        onChange(newValue ? [newValue] : [])
                      }
                      disabled={props.readonly || props.isLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Month"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={
                            error
                              ? error.message
                              : 'Select the month for this once-off expense'
                          }
                        />
                      )}
                    />
                  )}
                  rules={{
                    validate: (val) =>
                      getMonthsRequired() && (!val || val.length !== 1)
                        ? 'Please select one month'
                        : true,
                  }}
                />
              </Grid>
            )}
            {frequency === 'monthly' && (
              <Grid item xs={12}>
                <Controller
                  name="months"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      multiple
                      options={MONTHS}
                      getOptionLabel={(option) => option}
                      value={value || []}
                      onChange={(_, newValue) => onChange(newValue)}
                      disabled={props.readonly || props.isLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Months"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={
                            error
                              ? error.message
                              : 'Select all months this expense applies to'
                          }
                        />
                      )}
                    />
                  )}
                  rules={{
                    validate: (val) =>
                      getMonthsRequired() && (!val || val.length === 0)
                        ? 'Please select at least one month'
                        : true,
                  }}
                />
              </Grid>
            )}
            {frequency === 'quarterly' && (
              <Grid item xs={12}>
                <Controller
                  name="quarters"
                  control={control}
                  render={({field: {onChange, value}, fieldState: {error}}) => (
                    <Autocomplete
                      multiple
                      options={QUARTERS}
                      getOptionLabel={(option) => option}
                      value={value || []}
                      onChange={(_, newValue) => onChange(newValue)}
                      disabled={props.readonly || props.isLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Quarters"
                          variant="outlined"
                          fullWidth
                          error={!!error}
                          helperText={
                            error
                              ? error.message
                              : 'Select all quarters this expense applies to'
                          }
                        />
                      )}
                    />
                  )}
                  rules={{
                    validate: (val) =>
                      getQuartersRequired() && (!val || val.length === 0)
                        ? 'Please select at least one quarter'
                        : true,
                  }}
                />
              </Grid>
            )}
          </Grid>
          {!props.readonly && (
            <Grid container spacing={2} style={{marginTop: '1rem'}}>
              <Grid item xs={12} sm={6}>
                {props.cancelButtonTitle && (
                  <Button
                    className="secondary-btn"
                    variant="contained"
                    fullWidth
                    disableElevation
                    disabled={props.isLoading}
                    onClick={props.onCancel}
                  >
                    {props.cancelButtonTitle}
                  </Button>
                )}
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  className="primary-btn"
                  type="submit"
                  variant="contained"
                  fullWidth
                  disableElevation
                  color="primary"
                  disabled={props.isLoading}
                >
                  {props.isLoading ? (
                    <CircularProgress color="primary" size={24} thickness={6} />
                  ) : (
                    props.submitButtonTitle
                  )}
                </Button>
              </Grid>
            </Grid>
          )}
        </form>
      </div>
    </div>
  );
}
