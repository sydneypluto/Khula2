import React from 'react';
import {useForm, Controller} from 'react-hook-form';
import {Button, TextField, MenuItem} from '@material-ui/core';
import './WalletRestrictionForm.scss';

export interface IWalletRestrictionFormSubmission {
  category: string; // subcat ID
  maxSpend: number;
}

interface IFarmInputProductSubCategory {
  id: string;
  code: string;
  description: string;
}

interface WalletRestrictionFormProps {
  restriction?: {
    category: string;
    maxSpend: number;
  };

  // We now receive subcat objects so we can display description but store ID
  subCategories: IFarmInputProductSubCategory[];

  isLoading?: boolean;
  onSubmit: (data: IWalletRestrictionFormSubmission) => void;
  onCancel: () => void;
}

export function WalletRestrictionForm(props: WalletRestrictionFormProps) {
  const {restriction, subCategories, isLoading, onSubmit, onCancel} = props;

  const defaultValues: IWalletRestrictionFormSubmission = {
    category: restriction?.category || '',
    maxSpend: restriction?.maxSpend ?? 0,
  };

  const {
    handleSubmit,
    control,
    formState: {errors},
  } = useForm<IWalletRestrictionFormSubmission>({
    defaultValues,
  });

  const isEditing = !!restriction;
  const headingText = isEditing ? 'Edit Restriction' : 'Add Restriction';
  const saveButtonText = isEditing ? 'Save Changes' : 'Save';

  // Called on final form submit
  const handleFormSubmit = (data: IWalletRestrictionFormSubmission) => {
    onSubmit(data);
  };

  return (
    <div className="wallet-restriction-form-container">
      <h3>{headingText}</h3>

      <form
        onSubmit={handleSubmit(handleFormSubmit)}
        className="wallet-restriction-form"
      >
        {/* Subcategory dropdown */}
        <Controller
          name="category"
          control={control}
          rules={{required: 'Category is required'}}
          render={({field}) => (
            <TextField
              {...field}
              select
              label="Category"
              variant="outlined"
              fullWidth
              margin="normal"
              disabled={isLoading}
              error={!!errors.category}
              helperText={errors.category?.message}
            >
              {subCategories.map((sub) => (
                <MenuItem key={sub.id} value={sub.id}>
                  {sub.description}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        {/* Max Spend */}
        <Controller
          name="maxSpend"
          control={control}
          rules={{
            required: 'Amount is required',
            min: {value: 0, message: 'Amount must be >= 0'},
          }}
          render={({field}) => (
            <TextField
              {...field}
              label="Max Rand Spend"
              variant="outlined"
              type="number"
              fullWidth
              margin="normal"
              disabled={isLoading}
              error={!!errors.maxSpend}
              helperText={errors.maxSpend?.message}
            />
          )}
        />

        <div className="button-row" style={{marginTop: 16}}>
          <Button variant="outlined" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="primary"
            type="submit"
            disabled={isLoading}
            style={{marginLeft: 12}}
          >
            {isLoading ? 'Saving…' : saveButtonText}
          </Button>
        </div>
      </form>
    </div>
  );
}
