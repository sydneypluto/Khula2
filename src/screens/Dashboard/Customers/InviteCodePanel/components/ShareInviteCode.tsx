import React, {useState} from 'react';
import html2canvas from 'html2canvas';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import {_GetInviteUrlRoot} from '../utils';
import QrCodeToolTip from './QRCodeToolTip';

const ShareInviteCode = ({}) => {
  const inviteCode = AuthenticatedUserService.getInvitationCode();
  const urlToShare = `${_GetInviteUrlRoot()}/${inviteCode}`.toLocaleLowerCase();
  const urlToView = `${_GetInviteUrlRoot(
    true,
  )}/${inviteCode}`.toLocaleLowerCase();
  const downloadBtnId = 'qr-download';
  const [isCopied, setIsCopied] = useState(false);

  async function copyTextToClipboard(text: string) {
    if ('clipboard' in navigator) {
      return await navigator.clipboard.writeText(text);
    } else {
      return document.execCommand('copy', true, text);
    }
  }

  const handleCopyClick = () => {
    copyTextToClipboard(urlToShare)
      .then(() => {
        setIsCopied(true);
        setTimeout(() => {
          setIsCopied(false);
        }, 2000);
      })
      .catch((err) => {
        console.log(err);
      });
  };
  const handleDownload = () => {
    const card: any = document.getElementById('qrCard');
    if (card) {
      html2canvas(card).then((canvas: any) => {
        document.body.appendChild(canvas);
        const data = canvas.toDataURL('image/png');
        const link = document.createElement('a');

        link.href = data;
        link.download = `${AuthenticatedUserService.getUserFullName()} invitation code.png`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      });
    }
  };
  return (
    <div className="invite-code-share-box">
      <div className="k-row share-line" style={{alignItems: 'center'}}>
        <div className="text-code">{urlToView}</div>
        <div className="action-btn" onClick={() => handleCopyClick()}>
          {isCopied ? 'Copied!' : 'Copy'}
        </div>
        <div className="mx-3">or</div>
        <div>
          <div
            className="action-btn"
            data-tip
            data-for={downloadBtnId}
            onClick={() => handleDownload()}
          >
            Download QR
          </div>
          <QrCodeToolTip
            dataFor={downloadBtnId}
            url={urlToShare}
            inviteCode={inviteCode}
          />
        </div>
      </div>
      <div className="f-12">
        This is your personal invite code. Just copy and share
      </div>
    </div>
  );
};

export default ShareInviteCode;
