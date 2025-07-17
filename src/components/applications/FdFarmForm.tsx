import React from 'react';
import {useForm, Controller, useWatch} from 'react-hook-form';
import {
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  TextField,
  Typography,
} from '@material-ui/core';
import {IFdFarm} from 'constants/interfaces';

/* ---------- helper ---------- */
const toDateInputValue = (raw: unknown): string => {
  if (raw === null || raw === undefined) return '';
  if (typeof raw === 'string') return raw.split('T')[0];
  const num = Number(raw);
  if (Number.isNaN(num)) return '';
  const d = new Date(num > 1e12 ? num : num * 1000);
  return d.toISOString().slice(0, 10);
};

/* ---------- component ---------- */
export function FdFarmForm(props: {
  farm?: IFdFarm;
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (farm: Partial<IFdFarm>) => void;
  cancelButtonTitle?: string;
  onCancel?: () => void;
  readonly?: boolean;
}) {
  /* local shape (string leaseEndDate) */
  type Submission = {
    name: string;
    description?: string;
    numberOfLeasedHectares?: number;
    ownedHectares?: number;
    irrigatedHectares?: number;
    drylandHectares?: number;
    isLeased?: boolean;
    leaseEndDate?: string; // string while in the form
    waterRights?: boolean;
    fullTimeFarming?: boolean;
    shortTermGoals?: string;
    longTermGoals?: string;
    landComposition?: string;
    workforceNumber?: number;
    workerTrust?: string;
    employmentBeforeAndAfter?: string;
  };

  const {handleSubmit, control} = useForm<Partial<Submission>>({
    defaultValues: {
      ...props.farm,
      leaseEndDate: toDateInputValue(props.farm?.leaseEndDate),
      fullTimeFarming: props.farm?.fullTimeFarming ?? false,
    },
  });

  const isLeased = useWatch({control, name: 'isLeased'});

  /* --- convert leaseEndDate to number before emitting --- */
  const onSubmit = (data: Partial<Submission>) => {
    const leaseEnd =
      data.leaseEndDate && data.leaseEndDate !== ''
        ? Math.floor(Date.parse(data.leaseEndDate) / 1000)
        : undefined;

    const payload: Partial<IFdFarm> = {
      ...(data as Omit<Partial<Submission>, 'leaseEndDate'>),
      leaseEndDate: leaseEnd,
      fullTimeFarming: data.fullTimeFarming,
    } as any; // cast so we can include extra fields

    props.onSubmit(payload);
  };

  return (
    <div className="generic-form-container fd-farm-form">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={2} className="form-section">
            {/* ───────── Farm Info ───────── */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Farm Information
              </Typography>
            </Grid>

            {/* Name */}
            <Grid item xs={12}>
              <Controller
                name="name"
                control={control}
                rules={{required: 'Farm name is required'}}
                render={({field, fieldState: {error}}) => (
                  <TextField
                    {...field}
                    label="Farm Name"
                    variant="outlined"
                    fullWidth
                    error={!!error}
                    helperText={error?.message}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                render={({field, fieldState: {error}}) => (
                  <TextField
                    {...field}
                    label="Description"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    rowsMax={10}
                    error={!!error}
                    helperText={error?.message}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
              />
            </Grid>

            {/* ───────── Land Details ───────── */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Land Details
              </Typography>
            </Grid>

            {/* numeric hectarage fields */}
            {(
              [
                {name: 'numberOfLeasedHectares', label: 'Leased Hectares'},
                {name: 'ownedHectares', label: 'Owned Hectares'},
                {name: 'irrigatedHectares', label: 'Irrigated Hectares'},
                {name: 'drylandHectares', label: 'Dryland Hectares'},
              ] as const
            ).map(({name, label}) => (
              <Grid item xs={6} key={name}>
                <Controller
                  name={name}
                  control={control}
                  render={({field, fieldState: {error}}) => (
                    <TextField
                      {...field}
                      label={label}
                      variant="outlined"
                      fullWidth
                      type="number"
                      onChange={(e) =>
                        field.onChange(parseFloat(e.target.value))
                      }
                      error={!!error}
                      helperText={error?.message}
                      disabled={props.readonly || props.isLoading}
                    />
                  )}
                />
              </Grid>
            ))}

            {/* Is Leased? */}
            <Grid item xs={12}>
              <Controller
                name="isLeased"
                control={control}
                render={({field}) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        color="primary"
                        {...field}
                        checked={field.value || false}
                        disabled={props.readonly || props.isLoading}
                      />
                    }
                    label="Is Leased?"
                  />
                )}
              />
            </Grid>

            {/* Lease End */}
            {isLeased && (
              <Grid item xs={12}>
                <Controller
                  name="leaseEndDate"
                  control={control}
                  render={({field, fieldState: {error}}) => (
                    <TextField
                      {...field}
                      label="Lease End Date"
                      variant="outlined"
                      fullWidth
                      type="date"
                      InputLabelProps={{shrink: true}}
                      error={!!error}
                      helperText={error?.message}
                      disabled={props.readonly || props.isLoading}
                    />
                  )}
                />
              </Grid>
            )}

            {/* Water Rights & Full-time */}
            {(
              [
                {name: 'waterRights', label: 'Water Rights'},
                {name: 'fullTimeFarming', label: 'Full-time Farmer'},
              ] as const
            ).map(({name, label}) => (
              <Grid item xs={12} key={name}>
                <Controller
                  name={name}
                  control={control}
                  render={({field}) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          color="primary"
                          {...field}
                          checked={field.value || false}
                          disabled={props.readonly || props.isLoading}
                        />
                      }
                      label={label}
                    />
                  )}
                />
              </Grid>
            ))}

            {/* Long-text fields */}
            {(
              [
                {name: 'shortTermGoals', label: 'Short-term Goals'},
                {name: 'longTermGoals', label: 'Long-term Goals'},
                {name: 'landComposition', label: 'Land Composition'},
              ] as const
            ).map(({name, label}) => (
              <Grid item xs={12} key={name}>
                <Controller
                  name={name}
                  control={control}
                  render={({field}) => (
                    <TextField
                      {...field}
                      label={label}
                      variant="outlined"
                      fullWidth
                      multiline
                      rows={3}
                      rowsMax={10}
                      disabled={props.readonly || props.isLoading}
                    />
                  )}
                />
              </Grid>
            ))}

            {/* Workforce & trust */}
            <Grid item xs={6}>
              <Controller
                name="workforceNumber"
                control={control}
                render={({field, fieldState: {error}}) => (
                  <TextField
                    {...field}
                    label="Workforce Number"
                    variant="outlined"
                    fullWidth
                    type="number"
                    onChange={(e) => field.onChange(parseFloat(e.target.value))}
                    error={!!error}
                    helperText={error?.message}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
              />
            </Grid>

            <Grid item xs={6}>
              <Controller
                name="workerTrust"
                control={control}
                render={({field}) => (
                  <TextField
                    {...field}
                    label="Worker Trust"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    rowsMax={10}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
              />
            </Grid>

            {/* Employment Before & After */}
            <Grid item xs={12}>
              <Controller
                name="employmentBeforeAndAfter"
                control={control}
                render={({field}) => (
                  <TextField
                    {...field}
                    label="Employment Before & After"
                    variant="outlined"
                    fullWidth
                    multiline
                    rows={3}
                    rowsMax={10}
                    disabled={props.readonly || props.isLoading}
                  />
                )}
              />
            </Grid>
          </Grid>

          {/* -------- action buttons -------- */}
          {!props.readonly && (
            <Grid container spacing={2} style={{marginTop: '1rem'}}>
              {props.cancelButtonTitle && (
                <Grid item xs={12} sm={6}>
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
                </Grid>
              )}
              <Grid item xs={12} sm={props.cancelButtonTitle ? 6 : 12}>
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
                    <CircularProgress size={24} thickness={6} />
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
