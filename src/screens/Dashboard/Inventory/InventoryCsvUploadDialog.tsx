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
  ISupplierUserProfile,
} from 'constants/interfaces';
import moment from 'moment';
import {ProductState} from 'appredux/reducers/reducer-products';

const headers = [
  {label: 'Depot', key: 'depotName'},
  {label: 'Product', key: 'productName'},
];

type InventoryTemplateRow = {
  depotName: string;
  productName: string;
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

  const dateFormatted = moment().format('YYYY-MM-DD');
  const templateFileName = `${dateFormatted} Inventory Template - ${props.user.company?.name}.csv`;

  useEffect(() => {
    setLoadingTemplate(true);
    Promise.resolve()
      .then(() =>
        generateTemplate(props.depotState.depots, props.productState.products),
      )
      .then(setTemplate)
      .finally(() => setLoadingTemplate(false));
  }, []);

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
): InventoryTemplateRow[] {
  const depotNames = depots
    .map((depot) => depot.name)
    .sort((a, b) => a.localeCompare(b));
  const productNames = products
    .map((product) => product.name)
    .sort((a, b) => a.localeCompare(b));

  const rows: InventoryTemplateRow[] = [];
  for (const depotName of depotNames) {
    for (const productName of productNames) {
      rows.push({depotName, productName});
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
