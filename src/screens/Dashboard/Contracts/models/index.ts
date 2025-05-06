import {IFarmer, IGenericType, IProduce, IUser} from 'constants/interfaces';

import {TFarmField} from 'screens/Dashboard/utils/SidePanel/Panels/Contracts/models';

export interface IContract {
  id: any;
  createdAt: String;
  farmer: IFarmer;
  produce: IProduce;
  variety: IGenericType;
  buyer: IUser;
  fieldType: any;
  expectedPrice: String;
  expectedPriceUnit: String;
  contractType: IGenericType;
  deliveryPreference: IGenericType;
  deliveryTerms: IGenericType;
  hectaresPlanted: String;
  estimatedHarvestQuantity: String;
  plantedDate: String;
  estimatedSupplyDate: String;
  isActive: Boolean;
  fields: Array<TFarmField>;
  fees: Array<{
    id: string;
    feeType: {id: string; feeName: string; feePercentage: number};
    amount: number;
  }>;
}
