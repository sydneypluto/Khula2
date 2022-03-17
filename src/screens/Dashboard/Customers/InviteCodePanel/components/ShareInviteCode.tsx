import React, {useState} from 'react';
import html2canvas from 'html2canvas';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import {_GetInviteUrlRoot} from '../utils';
import QrCodeToolTip from './QRCodeToolTip';
import {
  Button,
  Divider,
  InputAdornment,
  TextField,
  Typography,
} from '@material-ui/core';
import GetAppIcon from '@material-ui/icons/GetApp';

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
        <TextField
          size="small"
          style={{background: 'white', width: '24rem'}}
          className="input"
          variant="outlined"
          value={urlToView}
          disabled={true}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Divider
                  style={{height: 28, marginRight: 14}}
                  orientation="vertical"
                />
                <Button
                  onClick={() => handleCopyClick()}
                  onMouseDown={() => handleCopyClick()}
                >
                  {isCopied ? 'Copied!' : 'Copy'}
                </Button>
              </InputAdornment>
            ),
          }}
        />
        <div className="mx-3">or</div>
        <div>
          <Button
            variant="outlined"
            onClick={() => handleDownload()}
            startIcon={<GetAppIcon />}
            data-tip
            data-for={downloadBtnId}
            style={{background: 'white'}}
          >
            Download QR
          </Button>
          <QrCodeToolTip
            dataFor={downloadBtnId}
            url={urlToShare}
            inviteCode={inviteCode}
          />
        </div>
      </div>
      <Typography variant="caption" color="textSecondary">
        This is your personal invite code. Just copy and share
      </Typography>
    </div>
  );
};

export default ShareInviteCode;
