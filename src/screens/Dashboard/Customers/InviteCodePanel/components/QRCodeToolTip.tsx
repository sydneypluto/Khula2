import React from 'react';
import ReactTooltip from 'react-tooltip';
import {QRCode} from 'react-qrcode-logo';
import Logo from 'assets/images/logo.png';
import AuthenticatedUserService from 'services/AuthenticatedUserService';

type QrCodeToolTipProps = {
  dataFor: string;
  url: string;
  inviteCode: string;
};

const QrCodeToolTip = (props: QrCodeToolTipProps) => {
  const size = 250;
  const supplierName = AuthenticatedUserService.getUserFullName();
  const companyName = AuthenticatedUserService.getCompany()?.name;
  return (
    <ReactTooltip id={props.dataFor}>
      <div
        className="qr-card-container py-1"
        id="qrCard"
        style={{width: 400, height: 400}}
      >
        <span className="f-18 font-weight-500 mt-2 my-1">{supplierName}</span>
        <span className="f-14 font-weight-400 mb-2">({companyName})</span>
        <QRCode
          value={props.url}
          size={size}
          eyeRadius={5}
          qrStyle="dots"
          fgColor="#043333"
          logoImage={Logo}
          logoWidth={size * 0.2}
          logoHeight={size * 0.2}
        />
        <span>code:</span>
        <span className="invite-code">{props.inviteCode}</span>
      </div>
    </ReactTooltip>
  );
};

export default QrCodeToolTip;
