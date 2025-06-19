/* FdFarmerSupplierForm.tsx
   – polished layout to match Farm / Customer forms */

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
  supplierId: number | '' | string;
  productIds: number[];
};
export type Submission = {links: LinkInput[]};

/* ───────── component ───────── */
export function FdFarmerSupplierForm(props: {
  suppliers: {
    id: string;
    name: string;
    products: {id: number; name: string}[];
  }[];
  defaultLinks: LinkInput[];
  isLoading: boolean;
  submitButtonTitle: string;
  onSubmit: (d: Submission) => void;
  onCancel: () => void;
}) {
  const {control, handleSubmit, watch, setValue} = useForm<Submission>({
    defaultValues: {links: props.defaultLinks},
  });
  const {fields, append, remove} = useFieldArray({control, name: 'links'});
  const linksWatch = watch('links');

  return (
    <div className="generic-form-container fd-supplier-form">
      <div className="form-container">
        <form className="form" onSubmit={handleSubmit(props.onSubmit)}>
          <Grid container spacing={2} className="form-section">
            <Grid item xs={12}>
              <Typography variant="subtitle2">Primary suppliers</Typography>
            </Grid>

            {fields.map((field, idx) => {
              const supplierId = linksWatch?.[idx]?.supplierId;
              const selectedSupplier = props.suppliers.find(
                (s) => s.id === String(supplierId),
              );
              const productOptions = selectedSupplier?.products ?? [];
              const disabled = !selectedSupplier || productOptions.length === 0;

              return (
                <React.Fragment key={field.id}>
                  {/* supplier */}
                  <Grid item xs={12} sm={4}>
                    <Controller
                      name={`links.${idx}.supplierId`}
                      control={control}
                      rules={{required: true}}
                      render={({field}) => (
                        <TextField
                          {...field}
                          select
                          label="Supplier"
                          variant="outlined"
                          fullWidth
                          SelectProps={{native: true}}
                          onChange={(e) => {
                            field.onChange(e);
                            setValue(`links.${idx}.productIds`, []); // reset products
                          }}
                        >
                          <option value="" />
                          {props.suppliers.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </TextField>
                      )}
                    />
                  </Grid>

                  {/* products */}
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`links.${idx}.productIds`}
                      control={control}
                      render={({field}) => (
                        <Autocomplete
                          multiple
                          options={productOptions}
                          getOptionLabel={(o) => o.name}
                          value={productOptions.filter((p) =>
                            field.value.includes(p.id),
                          )}
                          onChange={(_, v) =>
                            field.onChange(v.map((x) => x.id))
                          }
                          disableCloseOnSelect
                          disabled={disabled}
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
                              placeholder={disabled ? 'No products' : 'Search…'}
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
              );
            })}

            {/* add button */}
            <Grid item xs={12}>
              <Button onClick={() => append({supplierId: '', productIds: []})}>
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
