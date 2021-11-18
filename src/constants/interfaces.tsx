import {ESidePanelView} from 'constants/index';

export interface IRouteScreenProps {
  history?: any;
  location?: any;
  match?: any;
}
export interface IGenericType {
  id?: any;
  name?: string;
  type?: string;
  category?: number;
}
export interface IAuthResponse {
  success: boolean;
  verified?: boolean;
  token?: string;
  message?: string;
  state?: number;
  active?: number;
}
export interface IGenericResponse {
  success?: boolean;
  message?: string;
  reference?: string;
}
export interface IVoucherTransactions {
  insertedOn: Date;
  state: number;
  price: number;
  id: number;
  product: IProductDetails;
}

export interface IFarmProfile {
  userType?: any;
  numberOfEmployees?: any;
  corporateRegNumber?: any;
  businessType?: any;
  beeScore?: any;
  farmName?: any;
  farmerName?: any;
  businessTypes?: any;
  turnover?: any;
  race?: any;
  gender?: any;
  farmFenced?: any;
  farmPloughed?: any;
  landOwnership?: any;
  leaseLength?: any;
  farmSize?: any;
  irrigationHectares?: any;
  irrigationOther?: any;
  irrigationTypes?: any;
  soilTest?: any;
  soilTestInterest?: any;
  sprayingProgram?: any;
  fertilizationProgram?: any;
  infrastructureTypes?: any;
  bankOptions?: any;
  fundingOptions?: any;
  financeOptions?: any;
  lookingForFinance?: any;
  waterTests?: any;
  waterDetails?: any;
  waterOther?: any;
  waterRights?: any;
  waterCapacity?: any;
  otherCertification?: any;
  activeCertification?: any;
  pastCertification?: any;
  experienceList?: any;
  mentorshipProgram?: any;
  farmingYears?: any;
  electricity?: any;
  insurance?: any;
}
export interface ISupplierUserProfile {
  id: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  address?: string;
  pictureUrl?: string;
  latlong?: string;
  isActive: boolean;
  depot?: IDepot;
  canViewOrdersAcrossAllDepots: boolean;
  statistics: ISupplierUserProfileStats;
  userId: string;
}

export interface ISupplierUserProfileStats {
  orders: number;
  todayOrders: number;
  yesterdayOrders: number;
  lastMonthOrders: number;
  ordersToFulfil: number;
  paidOrders: number;
  unpaidOrders: number;
}

export interface IDepot {
  id: number;
  nulandisId: number;
  code: string;
  name: string;
  isActive: boolean;
  contact: string;
  phone: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
  latitude: string;
  longitude: string;
}
export interface ISupplierUserInput {
  id?: string;
  name?: string;
  surname?: string;
  email?: string;
  password?: string;
  phone?: string;
  address?: string;
  pictureUrl?: string;
  latlong?: string;
  isActive?: boolean;
  depotId?: number;
  canViewOrdersAcrossAllDepots: boolean;
}
export interface ICompanyProfile {
  id: number;
  name: string;
  location?: string;
  image?: string;
  deliveryAddress?: string;
  invoiceAddress?: string;
  buyerType?: number;
}
export interface IProductDetails {
  id: number;
  name: string;
  price: number;
  category: string;
  date?: Date;
  stockCode: string;
  size: number;
  measurement: string;
  productType: string;
  lastUpdated: Date;
  produce?: string;
  bugs?: string;
  activeIngredient: string;
  tradeName?: string;
  variety?: string;
}
export interface IVoucherDetails {
  id: number;
  value: number;
  assignedAmount: number;
  farmer: IFarmProfile;
  categories: Array<string>;
  transactions: Array<IVoucherTransactions>;
  paid?: boolean;
  farmerDetails: IFarmerProfile;
}
export interface IVoucherInvoice {
  id: number;
  insertedOn: Date;
  updatedDate?: Date;
  paid: boolean;
  assignedAmount: number;
  vouchers: Array<IVoucherDetails>;
}
export interface IFarmerProfile {
  id: number;
  name: string;
  surname: string;
  image: string;
  farmProfileData: IFarmerProfileData;
  coverPhoto: string;
  createdOn: string;
  updatedOn: string;
  rating: number;
  totalTraded: number;
  deliveriesCompleted: number;
  produce: Array<IProduceLink>;
  distance: string;
  preferred: boolean;
  voucherStatus?: boolean;
  farmSize?: number;
  numberOfVouchers?: number;
}

export interface IFarmerProfileData {
  farmLatLong: string;
  farmName: string;
  farmType: string;
  province: string;
  farmSize: string;
  farmPloughed: string;
  waterTestInLastTwelveMonths: string;
  soilTestInLastTwelveMonths: boolean;
  turnover: string;
  landOwnership: string;
  certification: Array<IGenericType>;
  funding: Array<IGenericType>;
  infrastructure: Array<IGenericType>;
  irrigation: Array<IGenericType>;
}
export interface IProduceLink {
  produce: IProduce;
}
export interface IProduce {
  name: string;
  category: string;
}

export interface IVoucherTypeCreation {
  voucherLevel: number;
  key: any;
  name?: string;
  image?: string;
  category?: string;
  description?: string;
}
export interface IVoucherInCreation {
  voucherType: Array<IVoucherTypeCreation>;
  amount: number;
  farmers: Array<IFarmerProfile>;
}
export interface IProductSubcategory {
  key: any;
  voucherLevel: number;
  category: string;
  description: string;
}
export interface IProductCategory {
  name: string;
  id: any;
  image: string;
  voucherLevel: number;
  key: any;
  subCategory?: Array<IProductSubcategory>;
}
export interface ICartItem {
  category: Array<IVoucherTypeCreation>;
  amount: number;
  farmer: IFarmerProfile;
}

export interface IChartItem {
  label?: string;
  type?: string;
  fill?: false;
  lineTension?: number;
  backgroundColor?: string;
  borderColor?: string;
  borderCapStyle?: string;
  borderDash?: Array<any>;
  borderDashOffset?: number; // float
  borderJoinStyle?: string;
  pointBorderColor?: string;
  pointBackgroundColor?: string;
  pointBorderWidth?: number;
  pointHoverRadius?: number;
  pointHoverBackgroundColor?: string;
  pointHoverBorderColor?: string;
  pointHoverBorderWidth?: number;
  pointRadius?: number;
  pointHitRadius?: number;
  data?: Array<number>;
  borderWidth?: number;
  hoverBackgroundColor?: string;
  hoverBorderColor?: string;
}

export interface IChartDataAlias {
  labels?: Array<string>;
  datasets: Array<IChartItem>;
}

export interface IStatIteam {
  title?: string;
  image?: number | string;
  amount?: number | string;
  completed?: number;
}

export interface IPanelTypeInformation {
  panelType: ESidePanelView;
  data?: any;
}
export interface ISidePanel {
  open: boolean;
  panelInfo?: IPanelTypeInformation;
  withoutOverlay?: boolean;
}
export interface IFarmerFilter {
  certification?: Array<any>;
  farmSize?: {
    min: number;
    max: number;
  };
  landOwnership?: Array<string>;
  province?: Array<string>;
  produceType?: Array<any>;
  lookingForFunding?: Boolean;
}

export interface IFarmInputInvoice {
  id: number;
  invoiceNumber: string;
  insertedDate: string;
  updatedDate: string;
  isPaid: boolean;
  latitude: string;
  longitude: string;
  address: string;
  total: number;
  outstanding: number;
  farmer: IFarmer;
  orders: IFarmInputOrder[];
  depot: IDepot;
  deliveryType: 'Delivery' | 'Collection';
  documentUrl?: string;
  orderStatus: [
    {
      index: number;
      status: OrderStep;
      description: string;
    },
  ];
  currOrderStatus: {
    index: number;
    status: OrderStep;
    description: string;
  };
}

export type OrderStep = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface IFarmInputQuote {
  id: number;
  quoteNumber: string;
  insertedDate: string;
  updateDate: string;
  latitude: string;
  longitude: string;
  address: string;
  total: number;
  farmer: IFarmer;
  lineItems: IFarmInputQuoteLineItem[];
  depot: IDepot;
  isForDelivery: boolean;
  deliveryType: 'Delivery' | 'Collection';
  state: QuotationStatus;
  formattedState: FormattedQuotationStatus;
  isExpired: boolean;
}

export type QuotationStatus =
  | 'REJECTED'
  | 'PENDING'
  | 'IN_REVIEW'
  | 'PENDING_FARMER_REVIEW'
  | 'ACCEPTED';

export type FormattedQuotationStatus =
  | 'Rejected'
  | 'Pending'
  | 'In Review'
  | 'Pending Farmer Review'
  | 'Accepted';

export interface IFarmInputQuoteLineItem {
  id: number;
  retailPrice: number;
  price: number;
  originalQuantity: number;
  quantity: number;
  product: IFarmInputProduct;
}

export interface IFarmer {
  id: number;
  name: string;
  surname: string;
  email: string;
  phone: string;
  image: string;
  address?: string;
  farm?: IFarm;
  userId: string;
}

export interface IFarm {
  id: number;
  name: string;
  sizeHectares: string;
  type: string;
  turnover: string;
  numberOfEmployees: string;
  province: string;
  latLong: string;
}

export interface IFarmInputOrder {
  id: number;
  product: IFarmInputProduct;
  quantity: number;
  price: number;
  isDelivered: boolean;
  dueDate: string;
}

export interface IFarmInputProduct {
  id: number;
  name: string;
  price: number;
  category: string;
  stockCode: string;
  size: number;
  measurement: string;
  grade: string;
  isActive: boolean;
  activeIngredient: string;
  tradeName: string;
  image: string;
}

export interface IInputMessage {
  id: string;
  invoiceId: string;
  messageType: 'TEXT' | 'IMAGE' | 'PRODUCT';
  date: Date;
  isRead: boolean;
  senderType: 'FARMER' | 'SUPPLIER';
  textData?: {
    id: string;
    message: string;
  };
  productData?: {
    id: string;
    orderId: string;
    response: 'PENDING' | 'ACCEPTED' | 'REIMBURSEMENT';
    previousProduct: IFarmInputProduct;
    previousQuantity: number;
    previousPrice: number;
    replacementProduct: IFarmInputProduct;
    quantity: number;
    price: number;
  };
}

export interface IOrderReplacement {
  invoiceId: number;
  orderId: number;
  replacementProductStockCode: string;
  quantity: number;
  price: number;
}

export interface IQuoteMessage {
  id: string;
  quoteId: string;
  messageType: 'TEXT' | 'IMAGE' | 'PRODUCT';
  date: Date;
  message: string;
  senderType: 'FARMER' | 'SUPPLIER';
}

export interface IDepotStatistics {
  startDate: Date;
  endDate: Date;
  depot?: IDepot;
  invoicesTotal: number;
  invoicesCount: number;
  paidInvoicesTotal: number;
  paidInvoicesCount: number;
  unpaidInvoicesTotal: number;
  unpaidInvoicesCount: number;
  completedInvoicesTotal: number;
  completedInvoicesCount: number;
  incompleteInvoicesTotal: number;
  incompleteInvoicesCount: number;
  quotesTotal: number;
  quotesCount: number;
  activePendingQuotesTotal: number;
  activePendingQuotesCount: number;
  pendingQuotesTotal: number;
  pendingQuotesCount: number;
  completeQuotesTotal: number;
  completeQuotesCount: number;
  expiredQuotesTotal: number;
  expiredQuotesCount: number;
  rejectedQuotesTotal: number;
  rejectedQuotesCount: number;
}

export interface IInputQuoteProductInput {
  id?: string | number;
  stockCode: string;
  price: number;
  quantity: number;
}

export interface IInputQuoteAddress {
  address: string;
  latitude: string;
  longitude: string;
  deportId?: number;
}

export interface IUser {
  id: string;
  username: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  address: string;
  latLong: string;
  image: string;
  company?: ICompanyProfile;
  farmer: IFarmer;
}

export interface ISupportCustomer {
  user: IUser;
  farmer: IFarmer;
  lastMessage: ISupportMessage;
}

export interface ISupportMessage {
  id: string;
  date: Date;
  from: IUser;
  to: IUser;
  type: 'TEXT' | 'IMAGE' | 'REPLACEMENT_REQUEST';
  message: string;
}
