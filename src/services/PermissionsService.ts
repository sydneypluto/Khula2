import {
  ISupplierUserPermissions,
  ISupplierUserProfile,
} from 'constants/interfaces';

export class PermissionsService {
  private readonly permissions?: ISupplierUserPermissions;

  constructor(user: ISupplierUserProfile) {
    this.permissions = user.permissions;
  }

  shouldShowAnalytics() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageDepotQuotes ||
      this.permissions.manageCompanyQuotes ||
      this.permissions.manageAllQuotes ||
      this.permissions.manageDepotOrders ||
      this.permissions.manageCompanyOrders ||
      this.permissions.manageAllOrders
    );
  }

  shouldShowProducts() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageCompanyProducts ||
      this.permissions.manageAllProducts
    );
  }

  shouldShowCustomers() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageDepotCustomers ||
      this.permissions.manageCompanyCustomers ||
      this.permissions.manageAllCustomers
    );
  }

  shouldShowQuotes() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageDepotQuotes ||
      this.permissions.manageCompanyQuotes ||
      this.permissions.manageAllQuotes
    );
  }

  shouldShowOrders() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageDepotOrders ||
      this.permissions.manageCompanyOrders ||
      this.permissions.manageAllOrders
    );
  }

  shouldShowCompany() {
    if (!this.permissions) return false;
    return (
      this.permissions.manageCompany || this.permissions.manageAllCompanies
    );
  }

  shouldShowOnboard() {
    if (!this.permissions) return false;
    return this.permissions.onboardSuppliers;
  }
}
