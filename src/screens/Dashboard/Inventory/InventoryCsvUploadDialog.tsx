import Dialog from '@material-ui/core/Dialog';
import DialogTitle from '@material-ui/core/DialogTitle';
import DialogContent from '@material-ui/core/DialogContent';
import React, {useEffect, useState} from 'react';
import {connect} from 'react-redux';
import {DepotState} from 'appredux/reducers/reducer-depots';
import {CSVLink} from 'react-csv';
import {Button, CircularProgress} from '@material-ui/core';
import {
  IDepot,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  ISupplierUserProfile,
} from 'constants/interfaces';
import moment from 'moment';
import {ProductState} from 'appredux/reducers/reducer-products';
import {apiGetProductDepotInfo} from 'constants/Api';

const headers = [
  {label: 'Depot', key: 'depotName'},
  {label: 'Product', key: 'productName'},
  {label: 'Cost Price', key: 'costPrice'},
  {label: 'Selling Price', key: 'price'},
  {label: 'Min Order QTY', key: 'minOrderQuantity'},
  {label: 'Min Free Delivery QTY', key: 'minOrderQuantityFreeDelivery'},
  {label: 'Stock On Hand', key: 'stockOnHand'},
  {label: 'Active', key: 'isActive'},
];

type InventoryTemplateRow = {
  depotName: string;
  productName: string;
  costPrice?: number;
  price?: number;
  minOrderQuantity?: number;
  minOrderQuantityFreeDelivery?: number;
  stockOnHand?: number;
};

function InventoryCsvUploadDialog(props: {
  open: boolean;
  onClose: VoidFunction;
  user: ISupplierUserProfile;
  depotState: DepotState;
  productState: ProductState;
}) {
  const [loadingTemplate, setLoadingTemplate] = useState(true);
  const [template, setTemplate] = useState<InventoryTemplateRow[]>();
  const [, setProductDepotInfo] = useState<IFarmInputProductDepotInfo[]>();

  const dateFormatted = moment().format('YYYY-MM-DD');
  const templateFileName = `${dateFormatted} Inventory Template - ${props.user.company?.name}.csv`;

  useEffect(() => {
    if (!props.open) return;
    setLoadingTemplate(true);
    const depotIds = props.depotState.depots.map((depot) =>
      depot.id.toString(),
    );
    const productIds = props.productState.products.map((product) =>
      product.id.toString(),
    );
    apiGetProductDepotInfo({productIds, depotIds})
      .then((productDepotInfo) => {
        setProductDepotInfo(productDepotInfo);
        const template = generateTemplate(
          props.depotState.depots,
          props.productState.products,
          productDepotInfo,
        );
        setTemplate(template);
      })
      .finally(() => setLoadingTemplate(false));
  }, [props.open]);

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      className="update-password-dialog"
    >
      <DialogTitle>Upload Inventory</DialogTitle>
      <DialogContent>
        {loadingTemplate && <CircularProgress size={40} thickness={4} />}
        {!loadingTemplate && (
          <CSVLink
            filename={templateFileName}
            data={template!}
            headers={headers}
          >
            <Button variant="text" size="small" color="primary">
              Download Template
            </Button>
          </CSVLink>
        )}
      </DialogContent>
    </Dialog>
  );
}

function generateTemplate(
  depots: IDepot[],
  products: IFarmInputProduct[],
  productDepotInfo: IFarmInputProductDepotInfo[],
): InventoryTemplateRow[] {
  depots = depots.sort((a, b) => a.name.localeCompare(b.name));
  products = products.sort((a, b) => a.name.localeCompare(b.name));

  type ProductMap = {[productId: string]: IFarmInputProductDepotInfo};
  type DepotProductMap = {[depotId: string]: ProductMap};

  const depotProductMap: DepotProductMap = {};
  for (const info of productDepotInfo) {
    if (!depotProductMap[info.depotId]) depotProductMap[info.depotId] = {};
    depotProductMap[info.depotId][info.productId] = info;
  }

  const rows: InventoryTemplateRow[] = [];
  for (const depot of depots) {
    for (const product of products) {
      const info = depotProductMap[depot.id]?.[product.id];
      rows.push({
        depotName: depot.name,
        productName: product.name,
        costPrice: info?.costPrice,
        price: info?.price,
        minOrderQuantity: info?.minOrderQuantity,
        minOrderQuantityFreeDelivery: info?.minOrderQuantityFreeDelivery,
        stockOnHand: info?.stockOnHand,
        // isActive: info?.isActive, // not visible on inventory form
      });
    }
  }
  return rows;
}

const mapStateToProps = (state: any) => {
  return {
    user: state.user,
    productState: state.products,
    productDepotInfo: state.productDepotInfos,
    subSubCategoriesState: state.subSubCategories,
    depotState: state.depots,
  };
};

export default connect(mapStateToProps)(InventoryCsvUploadDialog);
