import React from 'react'
import { NavLink } from 'react-router-dom'
// import { raTOGGLE_SIDEPANEL } from 'appredux/actions'

type SideBarItemType = {
    to: string,
    title: string
}
class SideBarItem extends React.Component<SideBarItemType> {
    render() {
        const { to, title } = this.props
        return (
            <NavLink to={to} className="btn" exact activeClassName="active">
                <div className="active-triangle"/>
                <div className="nav-title-container line-container">
                    <span className="nav-title">{title}</span>
                </div>
            </NavLink>
        )
    }
}

export default SideBarItem