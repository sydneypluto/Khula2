import React from 'react';
import {ISupplierUserProfile} from 'constants/interfaces';
import {ESidePanelView} from 'constants/index';
import {raTOGGLESIDEPANEL} from 'appredux/actions';

type TeamMemberItemProps = {
  teamMember: ISupplierUserProfile;
  index: number;
};

/**
 * Component to display each member item
 */
export default class TeamMemberItem extends React.Component<TeamMemberItemProps> {
  edit(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.EDIT_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  remove(teamMember: ISupplierUserProfile) {
    const type = {
      panelType: ESidePanelView.REMOVE_TEAM_MEMBER,
      data: teamMember,
    };
    raTOGGLESIDEPANEL(true, type, false);
  }

  render() {
    const {teamMember, index} = this.props;
    return (
      <div className="member-item-container row">
        <div className="index">{index + 1}</div>
        <div className="img-holder">
          <img
            className="img"
            src={teamMember.pictureUrl}
            alt={teamMember.name}
          />
        </div>
        <div className="member-info">
          <div className="member-name">
            {teamMember.name} {teamMember.surname}
          </div>
          <div className="member-contact">
            <span
              className="icon icon-email-envelope"
              style={{marginRight: '1rem'}}
            />
            {teamMember.email}
          </div>
          <div className="member-contact">
            <span className="icon icon-phone" style={{marginRight: '1.3rem'}} />
            {teamMember.phone}
          </div>
        </div>
        <div className="action-btns">
          <div
            className={`pointer`}
            onClick={() => this.edit(teamMember)}
            style={{marginRight: '2rem'}}
          >
            <div className="val green">
              <span className="icon icon-pencil1" />
              Edit
            </div>
          </div>
          <div className={`pointer`} onClick={() => this.remove(teamMember)}>
            <div className="val">
              <span className="icon icon-trash" />
              Remove
            </div>
          </div>
        </div>
      </div>
    );
  }
}
