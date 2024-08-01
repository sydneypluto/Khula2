import {
  IDepot,
  ISupplierCompanyPermissions,
  ISupplierUserProfile,
} from 'constants/interfaces';
import {SupplierUserPermissions} from 'constants/index';

export class PermissionsService {
  private readonly userPermissions: Set<string>;
  private readonly companyPermissions?: ISupplierCompanyPermissions;
  private readonly user?: ISupplierUserProfile;

  constructor(user?: ISupplierUserProfile) {
    this.userPermissions = new Set(
      user?.permissions?.map((permission) => permission.name),
    );
    this.companyPermissions = user?.companyPermissions;
    this.user = user;
  }

  hasPermission(permission: SupplierUserPermissions) {
    return this.userPermissions.has(permission);
  }

  shouldShowAnalytics() {
    if (!this.companyPermissions) return false;
    return (
      (this.companyPermissions.quotes &&
        this.userPermissions.has(SupplierUserPermissions.QUOTE_READ)) ||
      (this.companyPermissions.orders &&
        this.userPermissions.has(SupplierUserPermissions.ORDER_READ))
    );
  }

  shouldShowProducts() {
    if (!this.companyPermissions) return false;
    return (
      this.companyPermissions.products &&
      this.userPermissions.has(SupplierUserPermissions.PRODUCT_READ)
    );
  }

  shouldShowInventory() {
    if (!this.companyPermissions) return false;
    return (
      this.companyPermissions.products &&
      this.userPermissions.has(SupplierUserPermissions.DEPOT_PRODUCT_READ)
    );
  }

  shouldShowCustomers() {
    if (!this.companyPermissions) return false;
    return (
      this.companyPermissions.customers &&
      this.userPermissions.has(SupplierUserPermissions.CUSTOMER_READ)
    );
  }

  shouldShowQuotes() {
    if (!this.companyPermissions) return false;
    return (
      this.companyPermissions.quotes &&
      this.userPermissions.has(SupplierUserPermissions.QUOTE_READ)
    );
  }

  shouldShowOrders() {
    if (!this.companyPermissions) return false;
    return (
      this.companyPermissions.orders &&
      this.userPermissions.has(SupplierUserPermissions.ORDER_READ)
    );
  }

  shouldShowPurchaseOrders() {
    if (!this.companyPermissions) return false;
    return this.user?.isAECI;
  }

  shouldShowCompany() {
    if (!this.companyPermissions) return false;
    return this.userPermissions.has(SupplierUserPermissions.COMPANY_READ);
  }

  shouldShowDepots() {
    if (!this.companyPermissions) return false;
    return this.userPermissions.has(SupplierUserPermissions.DEPOT_READ);
  }

  shouldShowTeam() {
    if (!this.companyPermissions) return false;
    return this.userPermissions.has(SupplierUserPermissions.TEAM_READ);
  }

  shouldShowOnboard() {
    if (!this.companyPermissions) return false;
    return this.userPermissions.has(SupplierUserPermissions.COMPANY_ONBOARD);
  }

  getEditableDepots(allDepots: IDepot[]): IDepot[] {
    if (!this.user) return [];
    return !this.user.isKhulaAdmin && !this.user.isAdmin
      ? this.user.depots!
      : allDepots;
  }

  shouldShowWallet() {
    if (!this.companyPermissions) return false;
    return !!this.user?.isAECI;
  }

  shouldShowOrderBundles() {
    return !!this.user?.isKhulaAdmin;
  }
}
