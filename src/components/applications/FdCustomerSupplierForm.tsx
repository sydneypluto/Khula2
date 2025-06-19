import React from 'react';
import Autocomplete from '@material-ui/lab/Autocomplete';
import {
  Button,
  Chip,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from '@material-ui/core';
import {Controller, useFieldArray, useForm} from 'react-hook-form';

/* ───────── types ───────── */
export type LinkInput = {
  id?: number;
  customerId: number | '';
  cropIds: number[];
};
export type Submission = {links: LinkInput[]};

/* ───────── component ───────── */
export function FdCustomerSupplierForm(props: {
  customers: {id: number; name: string}[];
  crops: {id: number; name: string}[];
  defaultLinks: LinkInput[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (d: Submission) => void;
  onCancel: () => void;
}) {
  const {control, handleSubmit} = useForm<Submission>({
    defaultValues: {links: props.defaultLinks},
  });
  const {fields, append, remove} = useFieldArray({control, name: 'links'});

  return (
    <div className="generic-form-container fd-customer-form">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
              <Typography variant="subtitle2">Primary customers</Typography>
            </Grid>

            {fields.map((field, idx) => (
              <React.Fragment key={field.id}>
                {/* customer */}
                <Grid item xs={12} sm={4}>
                  <Controller
                    name={`links.${idx}.customerId`}
                    control={control}
                    rules={{required: true}}
                    render={({field}) => (
                      <TextField
                        {...field}
                        select
                        label="Customer"
                        variant="outlined"
                        fullWidth
                        SelectProps={{native: true}}
                      >
                        <option value="" />
                        {props.customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>

                {/* crops */}
                <Grid item xs={12} sm={6}>
                  <Controller
                    name={`links.${idx}.cropIds`}
                    control={control}
                    render={({field}) => (
                      <Autocomplete
                        multiple
                        options={props.crops}
                        getOptionLabel={(o) => o.name}
                        value={props.crops.filter((c) =>
                          field.value.includes(c.id),
                        )}
                        onChange={(_, v) => field.onChange(v.map((x) => x.id))}
                        disableCloseOnSelect
                        renderTags={(value, getTagProps) =>
                          value.map((opt, i) => (
                            <Chip
                              {...getTagProps({index: i})}
                              key={opt.id}
                              label={opt.name}
                              color="primary"
                              size="small"
                            />
                          ))
                        }
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            variant="outlined"
                            label="Products"
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

                {/* remove */}
                <Grid
                  item
                  xs={12}
                  sm={2}
                  style={{display: 'flex', alignItems: 'center'}}
                >
                  <Button onClick={() => remove(idx)}>Remove</Button>
                </Grid>
              </React.Fragment>
            ))}

            {/* add button */}
            <Grid item xs={12}>
              <Button onClick={() => append({customerId: '', cropIds: []})}>
                Add
              </Button>
            </Grid>
          </Grid>

          {/* footer actions */}
          <Grid container spacing={2} style={{marginTop: '1rem'}}>
            <Grid item xs={12} sm={6}>
              <Button
                variant="contained"
                fullWidth
                onClick={props.onCancel}
                disabled={props.isLoading}
              >
                Cancel
              </Button>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                color="primary"
                variant="contained"
                fullWidth
                type="submit"
                disabled={props.isLoading}
              >
                {props.isLoading ? (
                  <CircularProgress size={24} />
                ) : (
                  props.submitButtonTitle
                )}
              </Button>
            </Grid>
          </Grid>
        </form>
      </div>
    </div>
  );
}
