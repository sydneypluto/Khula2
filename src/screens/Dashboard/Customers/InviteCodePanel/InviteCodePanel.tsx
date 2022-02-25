import React from 'react';
import ShareInviteCode from './components/ShareInviteCode';

const InviteCodePanel = ({}) => {
  return (
    <div className="panel-container">
      <div className="title f-26 font-weight-800">
        Manage your customers with KHULA CRM
      </div>
      <div className="sub-title">
        Digital, more professional, and closer to your customers than ever
        before
      </div>
      <ShareInviteCode />
    </div>
  );
};

export default InviteCodePanel;
