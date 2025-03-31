/**
 * Class to handle the navigation services
 */
export default class NavigationService {
  private static _navigator: any;

  /**
   * Set up project navigation reference
   * @param {any} navigatorRef
   */
  static setTopLevelNavigator(navigatorRef: any) {
    this._navigator = navigatorRef;
  }

  /**
   * Use navigation reference to navigate to specific route
   * @param {string} routeName
   */
  static navigate(routeName: string) {
    if (this._navigator) {
      this._navigator.push(routeName);
    }
  }

  /**
   * Use navigation reference to return to previous route
   * @param {string} routeName
   * @param {any} params
   */
  static goBack() {
    if (this._navigator) {
      this._navigator.goBack();
    }
  }
}
