import React from 'react';
import {NavLink} from 'react-router-dom';
// import { raTOGGLESIDEPANEL } from 'appredux/actions'

type SideBarItemType = {
  to: string;
  title: string;
};

/**
 * Side bar item component
 */
class SideBarItem extends React.Component<SideBarItemType> {
  render() {
    const {to, title} = this.props;
    return (
      <NavLink to={to} className="btn" exact activeClassName="active">
        <div className="active-triangle" />
        <div className="nav-title-container line-container">
          <span className="nav-title">{title}</span>
        </div>
      </NavLink>
    );
  }
}

export default SideBarItem;
