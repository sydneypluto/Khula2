import {HeaderConfig, Row} from 'components/Table/KhulaSupplierTable';
import {ISupportCustomer} from 'constants/interfaces';

// We only need these columns:
// 1) Farmer
// 2) Farm Name
// 3) Hectares
// 4) Province
// 5) Address

export const customerTableHeaders = (): HeaderConfig[] => [
  {
    field: 'farmerFullName',
    title: 'Farmer',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmName',
    title: 'Farm Name',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmHectares',
    title: 'Hectares',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmProvince',
    title: 'Province',
    isSortable: true,
    isSearchable: true,
  },
  {
    field: 'farmAddress',
    title: 'Address',
    isSortable: true,
    isSearchable: true,
  },
];

// Default sort by the "Farmer" column
export const customerTableDefaultSortField = 'farmerFullName';

// If you have filters, define them here; empty for now
export const customerTableFilters = [];

/**
 * The row data to pass into KhulaSupplierTable.
 * We ONLY include fields that match `Row`—no `farmer` or `lastMessage`.
 */
/**
 * Build row data for KhulaSupplierTable.
 * @param {Array.<ISupportCustomer>} customers - Customers to render in the table
 * @param {Function} onSelect - Callback invoked when a row action is triggered
 * @return {Array.<Row>} Table rows matching the required Row shape
 */
export const customerTableRows = (
  customers: ISupportCustomer[],
  onSelect: (customer: ISupportCustomer) => any,
): Row[] =>
  customers.map((customer) => ({
    // Remove the spread of customer — do NOT do ...customer here
    id: customer.farmer.id,
    farmerFullName: `${customer.farmer.name} ${customer.farmer.surname}`,
    farmName: customer.farmer.farm?.name || '',
    farmHectares: customer.farmer.farm?.sizeHectares || '',
    farmProvince: customer.farmer.farm?.province || '',
    farmAddress: customer.farmer.address || '',
    // Optionally, provide a callback or custom field if needed:
    // onRowClick: () => onSelect(customer),
  }));
