import React, {useEffect, useState} from 'react';
import {RouteComponentProps, Link} from 'react-router-dom';
import {
  Box,
  Typography,
  Breadcrumbs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  TablePagination,
  Button,
} from '@material-ui/core';
import {apiGetUser} from './utils/graph';
import {IUser} from 'constants/interfaces';
import AddIcon from '@material-ui/icons/Add';
import {ESidePanelView} from 'constants/index';
import {reduxToggleSidePanel} from 'appredux/actions';

type ContractsProps = RouteComponentProps<{customerUserId: string}>;

const Contracts = (props: ContractsProps) => {
  const {customerUserId} = props.match.params;
  const [customerData, setCustomerData] = useState<IUser>();
  const [pagedData /* , setPagedData*/] = useState<any>([]);
  const [data /* , setData*/] = useState<any>([]);
  const [isLoading /* , setIsLoading*/] = useState(true);
  const [page /* , setPage*/] = useState(0);
  const [rowsPerPage /* , setRowsPerPage*/] = useState(10);
  useEffect(() => {
    apiGetUser(props.match.params.customerUserId)
      .then((user) => {
        setCustomerData(user);
      })
      .catch((error) => {
        console.error(error);
      });
  }, []);
  const openAddContract = () => {
    reduxToggleSidePanel(
      true,
      {
        panelType: ESidePanelView.ADD_CUSTOMER_CONTRACT,
        data: {farmId: customerData?.farmer?.farm?.id},
      },
      false,
    );
  };
  const farmName = customerData?.farmer?.farm?.name || 'Farm Name';
  return (
    <div className="contracts-container customers-container">
      <Box mb={2} className="breadcrumb-row">
        <Breadcrumbs aria-label="breadcrumb">
          <Link
            to="/customers"
            style={{textDecoration: 'none', color: '#267373'}}
          >
            Farmers
          </Link>
          <Link
            to={`/customers/dashboard/${customerUserId}`}
            style={{textDecoration: 'none', color: '#267373'}}
          >
            {farmName}
          </Link>
          <Typography color="textPrimary" style={{fontWeight: 700}}>
            Contracts
          </Typography>
        </Breadcrumbs>
      </Box>
      <Typography variant="h5" className="page-title">
        Contracts
      </Typography>
      <div className="search-row">
        <div></div>

        <div className="actions-right">
          <Button variant="outlined" className="filter-button" disabled>
            Filter
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openAddContract}
            size="medium"
            className="add-customer-button"
          >
            Create new contract
          </Button>
        </div>
      </div>
      <Box className="table-container">
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell className="clickable">Date</TableCell>
                <TableCell className="clickable">Farmer</TableCell>

                <TableCell className="clickable">Client</TableCell>

                <TableCell className="clickable">Crop</TableCell>

                <TableCell className="clickable">Contract Type</TableCell>

                <TableCell>Hectares</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Status</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {pagedData.map((cust: any) => {
                const fullName = `${cust.farmer.name} ${cust.farmer.surname}`;
                const farmName = cust.farmer.farm?.name || '';
                const farmHectares = cust.farmer.farm?.sizeHectares || '';
                const province = cust.farmer.farm?.province || '';
                const address = cust.farmer.address || '';

                return (
                  <TableRow
                    key={cust.farmer.id}
                    onClick={() => null}
                    style={{cursor: 'pointer'}}
                  >
                    <TableCell>{fullName}</TableCell>
                    <TableCell>{farmName}</TableCell>
                    <TableCell>{farmHectares}</TableCell>
                    <TableCell>{province}</TableCell>
                    <TableCell>{address}</TableCell>
                  </TableRow>
                );
              })}

              {/* If no data */}
              {pagedData.length === 0 && !isLoading && (
                <TableRow>
                  <TableCell colSpan={5}>No farmers found</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
        <TablePagination
          component="div"
          count={data.length}
          page={page}
          // onChangePage={handleChangePage}
          onChangePage={() => null}
          rowsPerPage={rowsPerPage}
          // onChangeRowsPerPage={handleChangeRowsPerPage}
        />
      </Box>
    </div>
  );
};

export default Contracts;
