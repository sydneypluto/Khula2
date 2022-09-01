import React, {useState} from 'react';
import {Button} from '@material-ui/core';
import {raTOGGLESIDEPANEL} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  IDepot,
  IFarmInputProduct,
  IProductPromoteInput,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {PromoteProductForm} from 'components/ProductForm/PromoteProductForm';

export default function PromoteProduct(props: {
  user: ISupplierUserProfile;
  product: IFarmInputProduct;
  depots: IDepot[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const onCreatePromotion = (promotion: IProductPromoteInput) => {
    setIsLoading(true);
    new Promise((resolve) => setTimeout(resolve, 3000))
      .then(() => {
        console.log('onCreatePromotion promotion', promotion);
        setHasSuccessfullyUpdated(true);
      })
      .catch((err) => {
        alert(
          'Failed to promote product at the moment. Please try again later',
        );
        console.error('Failed to promote product', err);
      })
      .finally(() => setIsLoading(false));
  };

  if (hasSuccessfullyUpdated) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">Successfully promoted product</div>
            </div>
            <div className="btn-container">
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => raTOGGLESIDEPANEL(false, null)}
              >
                View Products
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  return (
    <PromoteProductForm
      productId={props.product.id}
      depots={props.depots}
      isLoading={isLoading}
      submitButtonTitle={'Create'}
      onSubmit={onCreatePromotion}
      cancelButtonTitle={'Cancel'}
      onCancel={() => raTOGGLESIDEPANEL(false)}
    />
  );
}
