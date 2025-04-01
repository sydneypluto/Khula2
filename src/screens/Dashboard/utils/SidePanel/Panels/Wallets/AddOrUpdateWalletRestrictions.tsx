import React, {useEffect, useState} from 'react';
import {Skeleton} from '@material-ui/lab';
import {reduxToggleSidePanel} from 'appredux/actions';
import {WalletRestrictionForm} from 'components/WalletRestrictionForm/WalletRestrictionForm';

import {
  apiCreateAccountRestriction,
  apiGetInputProductSubCategories,
} from 'constants/Api';

interface IFarmInputProductSubCategory {
  id: string;
  code: string;
  description: string;
}

interface AddOrUpdateWalletRestrictionsProps {
  walletId?: string | number;
  restriction?: {
    category: string;
    maxSpend: number;
  };
}

export default function AddOrUpdateWalletRestrictions(
  props: AddOrUpdateWalletRestrictionsProps,
) {
  const isAdding = !props.restriction;

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingCategories, setIsLoadingCategories] = useState(false);

  // Store full subcategory objects here
  const [subCategories, setSubCategories] = useState<
    IFarmInputProductSubCategory[]
  >([]);

  // Fetch real subcategories from the API
  useEffect(() => {
    setIsLoadingCategories(true);
    apiGetInputProductSubCategories()
      .then((fetchedSubs) => {
        // fetchedSubs is an array of { id, code, description }
        setSubCategories(fetchedSubs);
      })
      .catch((err) => {
        console.error('Error fetching categories:', err);
        setSubCategories([]);
      })
      .finally(() => setIsLoadingCategories(false));
  }, []);

  // Called by the form after user clicks "Save"
  const handleSubmitRestriction = async (submission: {
    category: string;
    maxSpend: number;
  }) => {
    if (!props.walletId) {
      alert('No walletId provided – cannot create or edit restriction!');
      return;
    }

    setIsLoading(true);
    try {
      // Ensure maxSpend is numeric (in case it's a string)
      const numericAmount = parseFloat(String(submission.maxSpend));

      if (isAdding) {
        const response = await apiCreateAccountRestriction(
          String(props.walletId),
          submission.category, // This is the subcat ID
          numericAmount,
        );
        if (!response.success) {
          alert('Failed to create restriction: ' + response.message);
        } else {
          alert(
            `Created new restriction: subcat ID=${submission.category}, R${numericAmount}`,
          );
        }
      } else {
        // Editing scenario
        alert(
          `Edited restriction: subcat ID=${submission.category}, R=${numericAmount}`,
        );
        // If you have an update API, call it here
      }
      reduxToggleSidePanel(false, null);
    } catch (err) {
      console.error('Error creating/editing restriction:', err);
      alert('Error creating/editing restriction. See console.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingCategories) {
    return (
      <div style={{padding: 16}}>
        <Skeleton variant="rect" height={80} />
      </div>
    );
  }

  return (
    <WalletRestrictionForm
      restriction={props.restriction}
      subCategories={subCategories} // pass subcat objects
      isLoading={isLoading}
      onSubmit={handleSubmitRestriction}
      onCancel={() => reduxToggleSidePanel(false, null)}
    />
  );
}
