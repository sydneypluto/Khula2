import React, {useState} from 'react';
import AuthenticatedUserService from 'services/AuthenticatedUserService';
import {_GetInviteUrlRoot} from '../utils';

const ShareInviteCode = ({}) => {
  const inviteCode = AuthenticatedUserService.getInvitationCode();
  const [isCopied, setIsCopied] = useState(false);

  async function copyTextToClipboard(text: string) {
    if ('clipboard' in navigator) {
      return await navigator.clipboard.writeText(text);
    } else {
      return document.execCommand('copy', true, text);
    }
  }

  const handleCopyClick = () => {
    copyTextToClipboard(`${_GetInviteUrlRoot(true)}/${inviteCode}`)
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
  return (
    <div className="invite-code-share-box">
      <div className="k-row share-line">
        <div className="text-code">{`${_GetInviteUrlRoot(
          true,
        )}/${inviteCode}`}</div>
        <div className="action-btn" onClick={() => handleCopyClick()}>
          {isCopied ? 'Copied!' : 'Copy'}
        </div>
      </div>
      <div className="f-12">
        This is your personal invite code. Just copy and share
      </div>
    </div>
  );
};

export default ShareInviteCode;
