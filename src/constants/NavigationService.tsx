let _navigator: any;

function setTopLevelNavigator(navigatorRef: any) {
    _navigator = navigatorRef;
}

function navigate(routeName: string, params?: any) {
    if (_navigator) {
        _navigator.push(routeName);
    }
}

// add other navigation functions that you need and export them

export default {
    navigate,
    setTopLevelNavigator,
};