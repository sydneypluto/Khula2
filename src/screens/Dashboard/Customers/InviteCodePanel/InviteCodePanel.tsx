import React from 'react';
import {Link} from 'react-router-dom';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import ShareInviteCode from './components/ShareInviteCode';

const InviteCodePanel = (props: {notInCustomers?: boolean}) => {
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
      {props.notInCustomers && (
        <Link to="/customers" className="customer-link">
          View Customer Page
          <ChevronRightIcon scale={0.1} />
        </Link>
      )}
    </div>
  );
};

export default InviteCodePanel;
