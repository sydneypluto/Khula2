import React, {useEffect, useState} from 'react';
import {Button} from '@material-ui/core';
import {
  reduxToggleSidePanel,
  reduxUpdateProductDepotInfo,
} from 'appredux/actions';
import CheckIcon from 'components/CheckIcon/CheckIcon';
import {Route} from 'react-router-dom';
import {
  FarmInputProductDepotInfoInput,
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {
  apiGetAdminAllDepots,
  apiGetProductDepotInfo,
  apiSaveProductDepotInfo,
} from 'constants/Api';
import {DepotProductForm} from 'components/ProductForm/DepotProductForm';
import {Skeleton} from '@material-ui/lab';
import {PermissionsService} from 'services/PermissionsService';
import {SupplierUserPermissions} from 'constants/index';

export default function AddOrUpdateInventory(props: {
  user: ISupplierUserProfile;
  product: IFarmInputProduct;
  depotIds: string[];
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [hasSuccessfullyUpdated, setHasSuccessfullyUpdated] = useState(false);

  const [isLoadingDepotInfo, setIsLoadingDepotInfo] = useState(false);
  const [productDepotInfo, setProductDepotInfo] = useState<
    IFarmInputProductDepotInfo[]
  >([]);
  const [depots, setDepots] = useState<IDepot[]>([]);

  useEffect(() => {
    setIsLoadingDepotInfo(true);
    apiGetProductDepotInfo({
      productIds: [props.product.id.toString()],
      depotIds: props.depotIds,
    })
      .then(setProductDepotInfo)
      .then(() => apiGetAdminAllDepots(props.depotIds))
      .then(setDepots)
      .catch((err) => {
        alert('Error loading depot information. Please try again later');
        console.error(err);
        setProductDepotInfo([]);
      })
      .finally(() => setIsLoadingDepotInfo(false));
  }, [props.product?.id, props.depotIds]);

  const onSubmitProductDepotInfo = (
    productDepotInfoInput: FarmInputProductDepotInfoInput[],
  ) => {
    setIsLoading(true);
    apiSaveProductDepotInfo(productDepotInfoInput)
      .then(async () => {
        const ids = productDepotInfo.map((item) => item.id);
        const updates = await apiGetProductDepotInfo({ids});
        reduxUpdateProductDepotInfo(updates);
      })
      .then(() => setHasSuccessfullyUpdated(true))
      .finally(() => setIsLoading(false));
  };

  const permissions = new PermissionsService(props.user);
  const canWriteDepotProduct = permissions.hasPermission(
    SupplierUserPermissions.DEPOT_PRODUCT_WRITE,
  );

  if (hasSuccessfullyUpdated) {
    return (
      <Route
        render={({history}) => (
          <div className="side-panel-success-container">
            <div className="mid-section">
              <div className="success-gif">
                <CheckIcon />
              </div>
              <div className="success-msg">Inventory updated successfully</div>
            </div>
            <div className="btn-container">
              <Button
                className="primary-btn"
                type="submit"
                variant="outlined"
                color="primary"
                disabled={isLoading}
                onClick={() => reduxToggleSidePanel(false, null)}
              >
                View Inventory
              </Button>
            </div>
          </div>
        )}
      />
    );
  }

  const LoadingForm = () => (
    <div className="form">
      <Skeleton variant={'rect'} height={600} />
    </div>
  );

  if (isLoadingDepotInfo) return <LoadingForm />;

  return (
    <DepotProductForm
      user={props.user}
      productId={props.product!.id.toString()}
      depots={depots}
      productsDepotInfo={productDepotInfo}
      isLoading={isLoading}
      submitButtonTitle={'Update'}
      onSubmit={onSubmitProductDepotInfo}
      cancelButtonTitle={'Cancel'}
      onCancel={() => reduxToggleSidePanel(false)}
      readonly={!canWriteDepotProduct}
    />
  );
}
