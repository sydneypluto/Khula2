import {
  inventoryCsvHeaders,
  InventoryCsvMapper,
  InventoryCsvRow,
} from 'screens/Dashboard/Inventory/InventoryCsvUtils';
import {
  IFarmInputProductDepotInfoInput,
  IDepot,
  IFarmInputProduct,
} from 'constants/interfaces';

const mockDepot = (id: number, name: string): IDepot => ({
  id: id,
  nulandisId: id,
  code: '',
  name: name,
  isActive: true,
  contact: '',
  phone: '',
  address1: '',
  address2: '',
  address3: '',
  address4: '',
  address5: '',
  latitude: '',
  longitude: '',
});

const mockProduct = (id: number, name: string): IFarmInputProduct => ({
  id: id,
  name: name,
  costPrice: 90,
  price: 100,
  category: 'string',
  stockCode: id.toString(),
  size: 4,
  measurement: 'ea',
  grade: 'a',
  isActive: true,
  tradeName: name,
  productType: 'A',
  provincialRestrictions: [],
  description: '',
  relatedProducts: [],
  bugs: [],
});

const depots: IDepot[] = [
  mockDepot(1, 'Depot1'),
  mockDepot(2, 'Depot2'),
  mockDepot(3, 'Depot3'),
];
const products: IFarmInputProduct[] = [
  mockProduct(1, 'Product1'),
  mockProduct(2, 'Product2'),
  mockProduct(3, 'Product3'),
];

const mockRow = (): InventoryCsvRow => ({
  Depot: depots[0].name,
  Product: products[0].name,
  'Cost Price': 1,
  'Selling Price': 2,
  'Min Order Quantity': 3,
  'Min Free Delivery Quantity': 4,
  'Stock On Hand': 5,
});

describe('InventoryCsvMapper Misc', () => {
  let mapper: InventoryCsvMapper;

  beforeEach(() => {
    mapper = new InventoryCsvMapper(depots, products);
  });

  test('Given empty csv should return error', () => {
    const csvRows: InventoryCsvRow[] = [];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toHaveLength(1);
    expect(mapping.errors[0]).toBe(InventoryCsvMapper.NO_ROWS());
  });

  test('Given csv with some missing columns should return error', () => {
    const row: InventoryCsvRow = mockRow();
    delete row['Cost Price'];
    delete row['Min Order Quantity'];
    const csvRows: any[] = [row];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    const expectedErrors = [
      InventoryCsvMapper.MISSING_COLUMN('Cost Price'),
      InventoryCsvMapper.MISSING_COLUMN('Min Order Quantity'),
    ];
    expect(mapping.errors).toStrictEqual(expectedErrors);
  });

  test('Given csv with all missing columns should return error', () => {
    const row = {random1: 1, random2: 2};
    const csvRows: any[] = [row];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    const expectedErrors = inventoryCsvHeaders.map((header) =>
      InventoryCsvMapper.MISSING_COLUMN(header),
    );
    expect(mapping.errors).toStrictEqual(expectedErrors);
  });

  test('Given valid row should map correctly', () => {
    const row: InventoryCsvRow = mockRow();
    const csvRows: any[] = [row];

    const mapping = mapper.map(csvRows);

    const expected: IFarmInputProductDepotInfoInput = {
      depotId: depots[0].id.toString(),
      productId: products[0].id.toString(),
      costPrice: parseFloat(row['Cost Price'] as any),
      price: parseFloat(row['Selling Price'] as any),
      minOrderQuantity: parseFloat(row['Min Order Quantity'] as any),
      minOrderQuantityFreeDelivery: parseFloat(
        row['Min Free Delivery Quantity'] as any,
      ),
      stockOnHand: parseFloat(row['Stock On Hand'] as any),
      isActive: true,
    };
    expect(mapping.input).toHaveLength(1);
    expect(mapping.input?.[0]).toStrictEqual(expected);
    expect(mapping.errors).toHaveLength(0);
  });

  test('Given row without values should not ignore row', () => {
    const row: InventoryCsvRow = mockRow();
    // @ts-ignore
    row['Cost Price'] = '';
    // @ts-ignore
    row['Selling Price'] = '';
    // @ts-ignore
    row['Min Order Quantity'] = '';
    // @ts-ignore
    row['Min Free Delivery Quantity'] = '';
    // @ts-ignore
    row['Stock On Hand'] = '';
    const csvRows: any[] = [row];

    const mapping = mapper.map(csvRows);

    const expected: IFarmInputProductDepotInfoInput = {
      depotId: depots[0].id.toString(),
      productId: products[0].id.toString(),
      costPrice: undefined,
      price: undefined,
      minOrderQuantity: undefined,
      minOrderQuantityFreeDelivery: undefined,
      stockOnHand: undefined,
      isActive: true,
    };
    expect(mapping.input).toHaveLength(1);
    expect(mapping.input?.[0]).toStrictEqual(expected);
    expect(mapping.errors).toHaveLength(0);
  });
});

describe('InventoryCsvMapper Depot & Product', () => {
  let mapper: InventoryCsvMapper;

  beforeEach(() => {
    mapper = new InventoryCsvMapper(depots, products);
  });

  test('Given undefined depot should return error', () => {
    const row: InventoryCsvRow = mockRow();
    // @ts-ignore
    row.Depot = undefined;
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_DEPOT(2, row.Depot),
    );
  });

  test('Given empty depot should return error', () => {
    const row: InventoryCsvRow = mockRow();
    row.Depot = '';
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_DEPOT(2, row.Depot),
    );
  });

  test('Given unknown depot should return error', () => {
    const row: InventoryCsvRow = mockRow();
    row.Depot = 'Unknown Depot';
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_DEPOT(2, row.Depot),
    );
  });

  test('Given undefined product should return error', () => {
    const row: InventoryCsvRow = mockRow();
    // @ts-ignore
    row.Product = undefined;
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_PRODUCT(2, row.Product),
    );
  });

  test('Given empty product should return error', () => {
    const row: InventoryCsvRow = mockRow();
    row.Product = '';
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_PRODUCT(2, row.Product),
    );
  });

  test('Given unknown product should return error', () => {
    const row: InventoryCsvRow = mockRow();
    row.Product = 'Unknown Product';
    const csvRows: any[] = [mockRow(), row, mockRow()];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.UNKNOWN_PRODUCT(2, row.Product),
    );
  });
});

describe('InventoryCsvMapper Cost Price', () => {
  let mapper: InventoryCsvMapper;

  beforeEach(() => {
    mapper = new InventoryCsvMapper(depots, products);
  });

  test('Given empty cost price should return undefined', () => {
    const row: InventoryCsvRow = mockRow();
    // @ts-ignore
    row['Cost Price'] = '';
    const csvRows: any[] = [mockRow(), mockRow(), row];

    const mapping = mapper.map(csvRows);

    expect(mapping.input?.[2]?.costPrice).toBe(undefined);
    expect(mapping.errors).toHaveLength(0);
  });

  test('Given invalid cost price should return error', () => {
    const row: InventoryCsvRow = mockRow();
    // @ts-ignore
    row['Cost Price'] = 'invalid';
    const csvRows: any[] = [mockRow(), mockRow(), row];

    const mapping = mapper.map(csvRows);

    expect(mapping.input).toBe(undefined);
    expect(mapping.errors).toContain(
      InventoryCsvMapper.INVALID_NUMBER(3, 'Cost Price', row['Cost Price']),
    );
  });

  test('Given valid cost price should return value', () => {
    const row: InventoryCsvRow = mockRow();
    const value = 123.45;
    // @ts-ignore
    row['Cost Price'] = value.toString();
    const csvRows: any[] = [mockRow(), mockRow(), row];

    const mapping = mapper.map(csvRows);

    expect(mapping.input?.[2]?.costPrice).toBe(value);
    expect(mapping.errors).toHaveLength(0);
  });
});

describe('InventoryCsvMapper Float Value', () => {
  let mapper: InventoryCsvMapper;

  beforeEach(() => {
    mapper = new InventoryCsvMapper(depots, products);
  });

  const generateTests = (
    csvKey: keyof InventoryCsvRow,
    inputKey: keyof IFarmInputProductDepotInfoInput,
  ) => {
    test(`Given empty ${csvKey} should return undefined`, () => {
      const row: InventoryCsvRow = mockRow();
      // @ts-ignore
      row[csvKey] = '';
      const csvRows: any[] = [mockRow(), mockRow(), row];

      const mapping = mapper.map(csvRows);

      expect(mapping.input?.[2]?.[inputKey]).toBe(undefined);
      expect(mapping.errors).toHaveLength(0);
    });

    test(`Given invalid ${csvKey} should return error`, () => {
      const row: InventoryCsvRow = mockRow();
      // @ts-ignore
      row[csvKey] = 'invalid';
      const csvRows: any[] = [mockRow(), mockRow(), row];

      const mapping = mapper.map(csvRows);

      expect(mapping.input).toBe(undefined);
      expect(mapping.errors).toContain(
        InventoryCsvMapper.INVALID_NUMBER(3, csvKey, row[csvKey]),
      );
    });

    test(`Given valid ${csvKey} should return value`, () => {
      const row: InventoryCsvRow = mockRow();
      const value = 123.45;
      // @ts-ignore
      row[csvKey] = value.toString();
      const csvRows: any[] = [mockRow(), mockRow(), row];

      const mapping = mapper.map(csvRows);

      expect(mapping.input?.[2]?.[inputKey]).toBe(value);
      expect(mapping.errors).toHaveLength(0);
    });
  };

  generateTests('Cost Price', 'costPrice');
  generateTests('Selling Price', 'price');
  generateTests('Min Order Quantity', 'minOrderQuantity');
  generateTests('Min Free Delivery Quantity', 'minOrderQuantityFreeDelivery');
  generateTests('Stock On Hand', 'stockOnHand');
});
